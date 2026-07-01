const path = require('path');
const fs = require('fs');
const pdf = require('pdf-parse');
const { GoogleGenAI } = require('@google/genai');

/**
 * @desc    Extract structured profile data from resume + bio using Gemini AI
 * @route   POST /api/mentors/ai-extract
 * @access  Private (Mentor)
 */
exports.aiExtractProfile = async (req, res, next) => {
  try {
    const { bio, linkedinUrl, resumeUrl } = req.body;

    // Validate that we have at least some input
    if (!bio && !resumeUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a bio or upload a resume first.'
      });
    }

    // Check for API key
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: 'AI service not configured. Please set GEMINI_API_KEY in your environment.'
      });
    }

    // Extract text from resume PDF if available
    let resumeText = '';
    if (resumeUrl) {
      const resumePath = path.join(__dirname, '../../', resumeUrl);
      if (fs.existsSync(resumePath)) {
        try {
          const dataBuffer = fs.readFileSync(resumePath);
          const pdfData = await pdf(dataBuffer);
          resumeText = pdfData.text || '';
        } catch (pdfErr) {
          console.error('PDF parse error:', pdfErr.message);
          // Continue without resume text
        }
      }
    }

    // Build the prompt for Gemini
    const prompt = `You are an AI assistant that extracts structured mentor profile data.

Given the following information about a mentor, extract and generate structured data.

${bio ? `**Bio provided by the mentor:**\n${bio}\n` : ''}
${resumeText ? `**Resume text (extracted from PDF):**\n${resumeText}\n` : ''}
${linkedinUrl ? `**LinkedIn URL (do NOT scrape, just use as context):**\n${linkedinUrl}\n` : ''}

Please generate the following in **valid JSON** format only (no markdown, no extra text):
{
  "professionalSummary": "A compelling 2-3 sentence professional summary highlighting their expertise and value proposition",
  "skills": ["skill1", "skill2", "skill3", ...],
  "experienceHighlights": ["highlight1", "highlight2", "highlight3", ...],
  "technologyTags": ["tag1", "tag2", "tag3", ...]
}

Rules:
- "skills" should be specific, relevant technical or soft skills (max 15)
- "experienceHighlights" should be concise bullet points of key achievements or roles (max 8)
- "technologyTags" should be short technology/framework/tool names for filtering (max 12)
- Keep everything professional and concise
- Return ONLY the JSON, no explanation`;

    // Call Gemini API
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
    });

    const text = response.text;

    // Parse the AI response — extract JSON from the response
    let parsed;
    try {
      // Try direct parse first
      parsed = JSON.parse(text);
    } catch {
      // Try to extract JSON from markdown code blocks
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[1].trim());
      } else {
        // Last resort: find JSON object in text
        const objMatch = text.match(/\{[\s\S]*\}/);
        if (objMatch) {
          parsed = JSON.parse(objMatch[0]);
        } else {
          throw new Error('Could not parse AI response');
        }
      }
    }

    res.status(200).json({
      success: true,
      data: {
        professionalSummary: parsed.professionalSummary || '',
        skills: parsed.skills || [],
        experienceHighlights: parsed.experienceHighlights || [],
        technologyTags: parsed.technologyTags || [],
      }
    });
  } catch (error) {
    console.error('AI extraction error:', error);
    res.status(500).json({
      success: false,
      message: 'AI extraction failed. Please try again or fill in manually.',
      error: error.message
    });
  }
};
