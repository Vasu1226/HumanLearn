const API_KEY = process.env.OPENROUTER_API_KEY;

// Multiple free models — tries each in order if one is rate-limited
const FREE_MODELS = [
    "openai/gpt-oss-20b:free",
    "nvidia/nemotron-3-nano-30b-a3b:free",
    "google/gemma-4-31b-it:free",
    "nvidia/nemotron-3-super-120b-a12b:free",
    "liquid/lfm-2.5-2.6b:free"
];

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function extractJSON(content) {
    // Strip markdown code fences
    content = content.replace(/```json/gi, "").replace(/```/g, "").trim();
    // Strip <think> reasoning tags (used by some models)
    content = content.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
    // Extract first JSON object
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found in model response");
    return JSON.parse(jsonMatch[0]);
}

async function callOpenRouter(systemPrompt, userPrompt) {
    if (!API_KEY) throw new Error("OPENROUTER_API_KEY is missing");

    let lastError = null;

    for (let i = 0; i < FREE_MODELS.length; i++) {
        const model = FREE_MODELS[i];
        try {
            const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${API_KEY}`,
                    "Content-Type": "application/json",
                    "HTTP-Referer": "http://localhost:5173",
                    "X-Title": "HumanLearn"
                },
                body: JSON.stringify({
                    model,
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: userPrompt }
                    ]
                })
            });

            if (response.status === 429 || response.status === 404) {
                const errBody = await response.text();
                console.warn(`[${model}] rate-limited/unavailable (${response.status}), trying next...`);
                lastError = new Error(`${model}: ${response.status}`);
                await sleep(800);
                continue;
            }

            if (!response.ok) {
                const errBody = await response.text();
                console.error(`[${model}] error:`, errBody);
                lastError = new Error(`OpenRouter error: ${response.status}`);
                await sleep(500);
                continue;
            }

            const data = await response.json();
            const content = data.choices?.[0]?.message?.content;
            if (!content) throw new Error("Empty response from model");

            console.log(`✓ Success with model: ${model}`);
            return extractJSON(content);

        } catch (err) {
            console.warn(`[${model}] threw: ${err.message}`);
            lastError = err;
            await sleep(500);
        }
    }

    throw lastError || new Error("All models failed");
}

async function simplifyText(text, level) {
    let levelInstruction = "";
    if (level === "Beginner") levelInstruction = "Use very simple language, suitable for a middle school student.";
    else if (level === "Technical") levelInstruction = "Simplify language but preserve important technical terminology.";
    else levelInstruction = "Use clear college-level language.";

    const systemPrompt = `You are a helpful learning assistant for students.
Simplify the given complex or AI-generated text so students can understand it easily.
Rules:
1. Preserve the original meaning — do not invent facts.
2. ${levelInstruction}
3. Break long sentences into shorter ones.
4. Explain difficult terms inline.
5. You MUST respond with ONLY a valid JSON object. No extra text, no markdown, no code fences.
Required JSON format:
{
  "simplifiedText": "The simplified version here...",
  "changes": ["Change description 1", "Change description 2", "Change description 3"]
}`;

    return await callOpenRouter(systemPrompt, `Simplify the following text:\n\n${text}`);
}

async function generateQuestions(simplifiedText) {
    const systemPrompt = `You are an educational assistant.
Generate exactly 3 comprehension questions to test a student's understanding of the given text.
Question types: (1) Concept understanding, (2) Own-word explanation, (3) Real-world application.
You MUST respond with ONLY a valid JSON object. No extra text, no markdown, no code fences.
Required JSON format:
{
  "questions": [
    "Question 1 here...",
    "Question 2 here...",
    "Question 3 here..."
  ]
}`;
    return await callOpenRouter(systemPrompt, `Generate questions based on this text:\n\n${simplifiedText}`);
}

async function evaluateAnswers(simplifiedText, questions, studentAnswers) {
    const systemPrompt = `You are an encouraging educational assistant.
Evaluate the student's answers based on conceptual understanding, not grammar.
Be supportive and constructive in your feedback.
You MUST respond with ONLY a valid JSON object. No extra text, no markdown, no code fences.
Required JSON format:
{
  "score": 85,
  "strengths": ["Strength 1", "Strength 2"],
  "weakAreas": ["Area needing improvement"],
  "recommendation": "Encouraging, actionable recommendation..."
}`;

    const userPrompt = `Context:\n${simplifiedText}\n\nQuestions and Student Answers:\n` +
        questions.map((q, i) => `Q${i + 1}: ${q}\nA${i + 1}: ${studentAnswers[i] || "(no answer)"}`).join("\n\n");

    return await callOpenRouter(systemPrompt, userPrompt);
}

module.exports = { simplifyText, generateQuestions, evaluateAnswers };
