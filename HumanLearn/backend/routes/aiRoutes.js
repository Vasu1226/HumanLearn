const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');

router.post('/simplify', async (req, res) => {
    try {
        const { text, level } = req.body;
        if (!text) return res.status(400).json({ error: "Text is required" });
        
        const result = await aiService.simplifyText(text, level || "Student");
        res.json(result);
    } catch (error) {
        console.error("Simplify error:", error);
        res.status(500).json({ error: "Failed to simplify content." });
    }
});

router.post('/questions', async (req, res) => {
    try {
        const { simplifiedText } = req.body;
        if (!simplifiedText) return res.status(400).json({ error: "Simplified text is required" });
        
        const result = await aiService.generateQuestions(simplifiedText);
        res.json(result);
    } catch (error) {
        console.error("Questions error:", error);
        res.status(500).json({ error: "Failed to generate questions." });
    }
});

router.post('/evaluate', async (req, res) => {
    try {
        const { simplifiedText, questions, studentAnswers } = req.body;
        if (!simplifiedText || !questions || !studentAnswers) return res.status(400).json({ error: "Missing required fields" });
        
        const result = await aiService.evaluateAnswers(simplifiedText, questions, studentAnswers);
        res.json(result);
    } catch (error) {
        console.error("Evaluate error:", error);
        res.status(500).json({ error: "Failed to evaluate answers." });
    }
});

module.exports = router;
