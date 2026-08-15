const API_URL = 'http://localhost:5000/api';
const TIMEOUT_MS = 90000;

/**
 * Strips sensitive data (API keys, stack traces, internal paths) from error messages
 * before they reach the UI.
 */
function sanitizeErrorMessage(rawMessage) {
  if (!rawMessage || typeof rawMessage !== 'string') {
    return 'An unexpected error occurred.';
  }

  // Remove anything that looks like an API key (Bearer tokens, long hex/base64 strings)
  let sanitized = rawMessage.replace(/Bearer\s+\S+/gi, '[redacted]');
  sanitized = sanitized.replace(/[a-f0-9]{32,}/gi, '[redacted]');
  sanitized = sanitized.replace(/sk-[a-zA-Z0-9_-]+/g, '[redacted]');

  // Remove file paths (Unix and Windows)
  sanitized = sanitized.replace(/\/[\w./-]+\.(js|ts|mjs|cjs)/g, '[internal]');
  sanitized = sanitized.replace(/[A-Z]:\\[\w.\\ -]+\.(js|ts|mjs|cjs)/gi, '[internal]');

  // Remove stack traces
  sanitized = sanitized.replace(/at\s+\S+\s+\(.*\)/g, '');
  sanitized = sanitized.replace(/\s{2,}/g, ' ');

  return sanitized.trim();
}

/**
 * Makes a POST request to the backend with timeout and error handling.
 */
async function apiPost(endpoint, body) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      let errorMessage = `Request failed with status ${response.status}.`;
      try {
        const errorData = await response.json();
        if (errorData.error) {
          errorMessage = sanitizeErrorMessage(errorData.error);
        }
      } catch {
        // Response body wasn't JSON — use the generic status message
      }
      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('The request timed out. Please try again.');
    }
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Unable to connect to the server. Please check your connection and try again.');
    }
    // Re-throw errors we already created with sanitized messages
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Simplifies text at the given level.
 * @param {string} text - The text to simplify
 * @param {string} level - Simplification level: "Beginner" | "Student" | "Technical"
 * @returns {Promise<{simplifiedText: string, changes: string[]}>}
 */
export async function simplifyText(text, level) {
  return apiPost('/simplify', { text, level });
}

/**
 * Generates comprehension questions from simplified text.
 * @param {string} simplifiedText - The simplified text to generate questions for
 * @returns {Promise<{questions: string[]}>}
 */
export async function generateQuestions(simplifiedText) {
  return apiPost('/questions', { simplifiedText });
}

/**
 * Evaluates student answers against the simplified text and questions.
 * @param {string} simplifiedText - The simplified text used as context
 * @param {string[]} questions - The questions that were asked
 * @param {string[]} studentAnswers - The student's answers
 * @returns {Promise<{score: number, strengths: string[], weakAreas: string[], recommendation: string}>}
 */
export async function evaluateAnswers(simplifiedText, questions, studentAnswers) {
  return apiPost('/evaluate', { simplifiedText, questions, studentAnswers });
}
