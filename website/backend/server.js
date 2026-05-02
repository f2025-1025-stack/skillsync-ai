const express = require('express');
const app = express();
const port = 5000;

// Load environment variables
require('dotenv').config();

// OpenAI setup
const OpenAI = require('openai');
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Middleware
app.use(express.json());

// CORS middleware for development (allow frontend to connect)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// API endpoint for analysis
app.post('/analyze', async (req, res) => {
  try {
    const { education, skills, interests, goal } = req.body;

    // Construct the prompt
    const prompt = `Student Profile:
Education: ${education}
Skills: ${skills}
Interests: ${interests.join(', ')}
Goal: ${goal}

Tasks:
1. Suggest best career paths in Pakistan (2026)
2. Identify missing skills
3. Recommend 3 local courses (Pakistan-based) and 2 international
4. Provide a step-by-step roadmap`;

    // Call OpenAI API
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1000,
    });

    // Send the response back
    res.json({ result: response.choices[0].message.content });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Bonus: Chatbot endpoint
app.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;

    const prompt = `You are a career advisor for students in Pakistan. Answer the following question helpfully: ${message}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 500,
    });

    res.json({ reply: response.choices[0].message.content });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});