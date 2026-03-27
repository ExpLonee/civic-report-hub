const { Anthropic } = require('@anthropic-ai/sdk');

async function classifyReport(title, description, location_text, imageBase64 = null, imageMimeType = null) {
    if (!process.env.ANTHROPIC_API_KEY) {
        console.warn('ANTHROPIC_API_KEY is not set. Skipping AI classification.');
        return {
            category: "other",
            confidence: 0.5,
            reasoning: "AI analysis skipped due to missing API key."
        };
    }

    const anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
    });

    let content = [
        {
            type: "text",
            text: `Please classify the following civic issue report into one of these categories: roads, water, electricity, sanitation, or other.

Title: ${title}
Description: ${description}
Location: ${location_text}

Return ONLY a JSON object in this exact format:
{
  "category": "roads" | "water" | "electricity" | "sanitation" | "other",
  "confidence": 0.0,
  "reasoning": "One sentence explaining why this category was chosen"
}`
        }
    ];

    if (imageBase64 && imageMimeType) {
        content.push({
            type: "image",
            source: {
                type: "base64",
                media_type: imageMimeType,
                data: imageBase64
            }
        });
    }

    try {
        const response = await anthropic.messages.create({
            model: "claude-3-5-sonnet-20241022",
            max_tokens: 200,
            messages: [{ role: "user", content: content }]
        });

        const textResponse = response.content[0].text;
        
        // Find JSON block if Claude wrapped it in markdown
        const jsonMatch = textResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            const validCategories = ['roads', 'water', 'electricity', 'sanitation', 'other'];
            if (!validCategories.includes(parsed.category)) {
                parsed.category = 'other';
            }
            return parsed;
        } else {
            throw new Error("Could not parse JSON from response");
        }
    } catch (err) {
        console.error("AI Classification Error:", err);
        return {
            category: "other",
            confidence: 0.5,
            reasoning: "Failed to perform AI classification. Defaulted to 'other'."
        };
    }
}

module.exports = {
    classifyReport
};
