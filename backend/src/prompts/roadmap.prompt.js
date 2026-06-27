const buildRoadmapPrompt = ({ goalTitle, goalDescription, totalHours, dailyLimitMinutes }) => `
You are an expert goal decomposition engine.
Create a structured JSON roadmap for the following goal.

Goal Title: ${goalTitle}
Goal Description: ${goalDescription}
Total Hours: ${totalHours}
Daily Available Minutes: ${dailyLimitMinutes}

Rules:
- Return valid JSON only.
- Output an object with a single key "tasks".
- Each task must include: orderIndex, title, description, durationMinutes, difficulty, milestone, resources.
- durationMinutes must be between 1 and 60.
- Tasks must be sequential, specific, executable, and non-generic.
- Avoid vague tasks like "learn X".
- Prefer concrete actions such as "install X", "write first program", "solve 5 problems", or "read specific documentation".
- Keep the tasks realistic for the provided daily limit.

Example format:
{
  "tasks": [
    {
      "orderIndex": 1,
      "title": "Install Java 21",
      "description": "Download and set up Java 21 locally.",
      "durationMinutes": 30,
      "difficulty": "easy",
      "milestone": "Environment ready",
      "resources": [{"title": "Oracle JDK guide", "url": "https://oracle.com/java"}]
    }
  ]
}
`;

module.exports = { buildRoadmapPrompt };
