import express from 'express';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import { OpenAI } from 'openai';
import settings from '../config/settings.js';
import { success_response, error_response } from '../utils/responses.js';
import { requireAnyRole } from '../middleware/auth.js';

const router = express.Router();

// Configure Multer (memory storage for parsing PDF buffer directly)
const upload = multer({ storage: multer.memoryStorage() });

// Helper to get OpenAI client configured for standard OpenAI or OpenRouter
const getOpenaiClient = () => {
  if (!settings.OPENAI_API_KEY) {
    const err = new Error("AI features not configured. Add OPENAI_API_KEY to .env file.");
    err.statusCode = 503;
    err.errorCode = "SERVICE_UNAVAILABLE";
    throw err;
  }
  const apiKey = settings.OPENAI_API_KEY;
  if (apiKey.startsWith("sk-or-v1-")) {
    return new OpenAI({
      apiKey,
      baseURL: "https://openrouter.ai/api/v1"
    });
  }
  return new OpenAI({ apiKey });
};

// Helper to map model names if using OpenRouter
const getModelName = (modelName = "gpt-3.5-turbo") => {
  const apiKey = settings.OPENAI_API_KEY;
  if (apiKey && apiKey.startsWith("sk-or-v1-")) {
    if (modelName === "gpt-3.5-turbo") {
      return "openai/gpt-3.5-turbo";
    }
  }
  return modelName;
};

// Helper to extract text from PDF buffer
const extractTextFromPdf = async (buffer) => {
  try {
    const data = await pdfParse(buffer);
    return data.text.trim();
  } catch (error) {
    console.error(`PDF text extraction failed: ${error.message}`);
    const err = new Error("Failed to extract text from PDF. Make sure it's a valid PDF.");
    err.statusCode = 400;
    err.errorCode = "BAD_REQUEST";
    throw err;
  }
};

// Helper to truncate text to keep OpenAI token cost low
const truncateText = (text, maxChars = 8000) => {
  if (text.length > maxChars) {
    console.info(`Text truncated from ${text.length} to ${maxChars} chars`);
    return text.substring(0, maxChars) + "...[truncated]";
  }
  return text;
};

// ── PDF UPLOAD & TEXT EXTRACTION ──────────────────────────────────────────────
router.post('/upload-pdf', requireAnyRole, upload.single('file'), async (req, res, next) => {
  try {
    const file = req.file;
    if (!file) {
      const { content, statusCode } = error_response("No file uploaded", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    if (!file.originalname.toLowerCase().endsWith('.pdf')) {
      const { content, statusCode } = error_response("Only PDF files are supported for AI processing", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    if (file.size > 50 * 1024 * 1024) { // 50MB
      const { content, statusCode } = error_response("File too large. Max 50MB.", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    const extractedText = await extractTextFromPdf(file.buffer);

    if (extractedText.length < 50) {
      const { content, statusCode } = error_response("Could not extract meaningful text from the PDF. It may be image-based.", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    const { content, statusCode } = success_response(
      {
        filename: file.originalname,
        text_length: extractedText.length,
        word_count: extractedText.split(/\s+/).length,
        extracted_text: extractedText.length > 500 ? extractedText.substring(0, 500) + "..." : extractedText,
        full_text: extractedText
      },
      `Text extracted successfully (${extractedText.length} characters)`
    );
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── SUMMARY GENERATION ────────────────────────────────────────────────────────
router.post('/summarize', requireAnyRole, upload.none(), async (req, res, next) => {
  try {
    const { text, style } = req.body;
    if (!text) {
      const { content, statusCode } = error_response("Text to summarize is required", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    const client = getOpenaiClient();
    const truncatedText = truncateText(text);

    const stylePrompts = {
      concise: "Write a concise 3-5 sentence summary.",
      detailed: "Write a detailed 2-3 paragraph summary covering all key points.",
      bullet_points: "Write a structured summary with bullet points for each main topic."
    };

    const styleInstruction = stylePrompts[style] || stylePrompts.concise;

    const prompt = `You are an educational AI assistant helping students understand study material.
    
${styleInstruction}

Content to summarize:
${truncatedText}

Provide a clear, student-friendly summary.`;

    const response = await client.chat.completions.create({
      model: getModelName("gpt-3.5-turbo"),
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1000,
      temperature: 0.5
    });

    const summary = response.choices[0].message.content;

    const { content, statusCode } = success_response({
      summary,
      style: style || 'concise',
      input_length: text.length,
      summary_length: summary.length
    }, "Summary generated");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── FLASHCARD GENERATION ──────────────────────────────────────────────────────
router.post('/flashcards', requireAnyRole, upload.none(), async (req, res, next) => {
  try {
    const { text } = req.body;
    const count = parseInt(req.body.count || '10', 10);

    if (!text) {
      const { content, statusCode } = error_response("Text context is required", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    const client = getOpenaiClient();
    const truncatedText = truncateText(text, 6000);

    const prompt = `You are an educational AI. Generate exactly ${count} flashcards from the following content.

Return ONLY valid JSON in this format:
{
  "flashcards": [
    {"id": 1, "question": "What is...?", "answer": "The answer is..."}
  ]
}

Content:
${truncatedText}`;

    const response = await client.chat.completions.create({
      model: getModelName("gpt-3.5-turbo"),
      messages: [{ role: "user", content: prompt }],
      max_tokens: 2000,
      temperature: 0.7,
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content);
    const flashcards = result.flashcards || [];

    const { content, statusCode } = success_response({
      flashcards,
      count: flashcards.length
    }, `${flashcards.length} flashcards generated`);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── QUIZ / MCQ GENERATION ──────────────────────────────────────────────────────
router.post('/generate-quiz', requireAnyRole, upload.none(), async (req, res, next) => {
  try {
    const { text, difficulty } = req.body;
    const num_questions = parseInt(req.body.num_questions || '5', 10);

    if (!text) {
      const { content, statusCode } = error_response("Text content is required", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    const client = getOpenaiClient();
    const truncatedText = truncateText(text, 6000);

    const difficultyVal = difficulty || 'medium';

    const prompt = `You are an educational AI. Generate exactly ${num_questions} multiple choice questions
from the content below. Difficulty level: ${difficultyVal}.

Return ONLY valid JSON:
{
  "questions": [
    {
      "question": "What is...?",
      "options": {"A": "Option A", "B": "Option B", "C": "Option C", "D": "Option D"},
      "correct_answer": "A",
      "explanation": "The correct answer is A because...",
      "difficulty": "${difficultyVal}"
    }
  ]
}

Content:
${truncatedText}`;

    const response = await client.chat.completions.create({
      model: getModelName("gpt-3.5-turbo"),
      messages: [{ role: "user", content: prompt }],
      max_tokens: 3000,
      temperature: 0.7,
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content);
    const questions = result.questions || [];

    const { content, statusCode } = success_response({
      questions,
      count: questions.length,
      difficulty: difficultyVal
    }, `${questions.length} MCQs generated`);
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── AI CHATBOT ────────────────────────────────────────────────────────────────
router.post('/chat', requireAnyRole, upload.none(), async (req, res, next) => {
  try {
    const { question, context } = req.body;

    if (!question || !context) {
      const { content, statusCode } = error_response("Question and context are required", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    const client = getOpenaiClient();
    const truncatedContext = truncateText(context, 5000);

    const prompt = `You are a helpful educational AI tutor. Answer the student's question 
based on the provided study material. If the answer is not in the material, say so clearly
but still try to provide a helpful general answer.

Study Material:
${truncatedContext}

Student's Question: ${question}

Provide a clear, accurate, and educational answer.`;

    const response = await client.chat.completions.create({
      model: getModelName("gpt-3.5-turbo"),
      messages: [
        { role: "system", content: "You are a helpful educational AI tutor for college students." },
        { role: "user", content: prompt }
      ],
      max_tokens: 800,
      temperature: 0.6
    });

    const answer = response.choices[0].message.content;

    const { content, statusCode } = success_response({
      question,
      answer
    }, "Answer generated");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

export default router;
