const axios = require('axios');
const { buildRoadmapPrompt } = require('../prompts/roadmap.prompt');

class GeminiService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
  }

  async generateRoadmap({ goalTitle, goalDescription, totalHours, dailyLimitMinutes }) {
    if (!this.apiKey) {
      throw new Error('Gemini API key is not configured.');
    }

    const prompt = buildRoadmapPrompt({ goalTitle, goalDescription, totalHours, dailyLimitMinutes });
    let lastError = null;

    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        const response = await axios.post(`${this.baseUrl}?key=${this.apiKey}`, {
          contents: [{ parts: [{ text: prompt }] }],
        }, {
          timeout: 60000, // Increased to 60 seconds
        });

        const text = response?.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const cleaned = text.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        
        if (!parsed || !Array.isArray(parsed) && !Array.isArray(parsed.tasks)) {
           // Some prompts return an array directly, others return { tasks: [] }. Adjust based on the prompt.
           // Assuming it returns an array as requested in the rules.
           if (Array.isArray(parsed)) return parsed;
           if (parsed.tasks && Array.isArray(parsed.tasks)) return parsed.tasks;
           throw new Error('Invalid JSON structure returned by Gemini.');
        }

        return Array.isArray(parsed) ? parsed : parsed.tasks;
      } catch (error) {
        console.warn(`Gemini generation failed on attempt ${attempt}:`, error.message);
        lastError = error;
        
        // If it's a 429 (Rate Limit), we should wait a bit longer or fail gracefully
        if (error.response && error.response.status === 429) {
           lastError = new Error('Gemini API Rate Limit Exceeded (429). Please try again in a few minutes.');
           if (attempt === 2) break;
           
           // Wait 3 seconds before retrying if rate limited
           await new Promise(resolve => setTimeout(resolve, 3000));
           continue;
        }

        // Small delay for other errors before retry
        if (attempt === 1) {
           await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }
    }

    throw new Error(lastError.message || 'Failed to generate roadmap after 2 attempts.');
  }
}

module.exports = new GeminiService();
