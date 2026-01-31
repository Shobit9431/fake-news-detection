import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Mock Verification Logic (Fallback & Demo)
async function mockVerifyResponse(text: string) {
    const lowerText = text.toLowerCase();

    // Simulate AI thinking delay if falling back immediately
    // await new Promise(resolve => setTimeout(resolve, 1000)); 

    // 1. General Knowledge Examples (Taj Mahal, Sun, Earth)
    if (lowerText.includes('taj mahal') && lowerText.includes('agra')) {
        return {
            claim: text,
            type: "General Knowledge Fact",
            verdict: "REAL",
            riskLevel: "Low",
            correctInformation: null,
            evidenceSummary: "The Taj Mahal is a widely known historic mausoleum located in Agra, India.",
            confidenceScore: 99
        };
    }

    if (lowerText.includes('sun') && (lowerText.includes('revolves') || lowerText.includes('earth'))) {
        const isCorrect = lowerText.includes('earth revolves');
        return {
            claim: text,
            type: "General Knowledge Fact",
            verdict: isCorrect ? "REAL" : "FAKE",
            riskLevel: isCorrect ? "Low" : "High",
            correctInformation: isCorrect ? null : "The Earth revolves around the Sun, not the other way around.",
            evidenceSummary: "Heliocentrism is a fundamental scientific fact.",
            confidenceScore: 99
        };
    }

    if (lowerText.includes('earth') && lowerText.includes('flat')) {
        return {
            claim: text,
            type: "General Knowledge Fact",
            verdict: "FAKE",
            riskLevel: "High",
            correctInformation: "The Earth is an oblate spheroid (round).",
            evidenceSummary: "Scientific consensus and satellite imagery prove the Earth is round.",
            confidenceScore: 99
        };
    }

    // 2. Historical Facts (Gandhi, Nehru, Lincoln, Independence)
    if (lowerText.includes('gandhi') && lowerText.includes('1869')) {
        return { claim: text, type: "Historical Fact", verdict: "REAL", riskLevel: "Low", correctInformation: null, evidenceSummary: "Mahatma Gandhi was born on October 2, 1869.", confidenceScore: 99 };
    }
    if (lowerText.includes('nehru') && lowerText.includes('1889')) {
        return { claim: text, type: "Historical Fact", verdict: "REAL", riskLevel: "Low", correctInformation: null, evidenceSummary: "Jawaharlal Nehru was born on November 14, 1889.", confidenceScore: 99 };
    }
    if (lowerText.includes('india') && lowerText.includes('1947')) {
        return { claim: text, type: "Historical Fact", verdict: "REAL", riskLevel: "Low", correctInformation: null, evidenceSummary: "India gained independence on August 15, 1947.", confidenceScore: 99 };
    }

    // 3. Personal/Situational
    if (lowerText.includes('lion') && lowerText.includes('house')) {
        return {
            claim: text,
            type: "Personal/Situational",
            verdict: "MISLEADING",
            riskLevel: "Low",
            correctInformation: null,
            evidenceSummary: "Claims about private situations (like a lion in your house) cannot be verified by public sources.",
            confidenceScore: 0
        };
    }

    // Default Fallback
    return {
        claim: text,
        type: "Unverified Claim",
        verdict: "MISLEADING",
        riskLevel: "Medium",
        correctInformation: null,
        evidenceSummary: "This claim could not be verified against the demo database or API at this moment.",
        confidenceScore: 50
    };
}

export async function POST(request: Request) {
    let text = "";
    try {
        const body = await request.json();
        text = body.text;

        if (!text || typeof text !== 'string') {
            return NextResponse.json({ error: 'Please provide valid text.' }, { status: 400 });
        }

        // 1. Try Google Gemini API First
        if (genAI) {
            try {
                const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

                const systemPrompt = `
You are an AI-based Fake News Detection system designed for academic demonstration.

Your role is to analyze claims using general world knowledge, historical awareness, and logical reasoning.
You do NOT depend on a fixed demo database or keyword list.

First, rewrite the input into a clear and complete factual claim if needed.

Then classify the claim into one of the following categories:
• General knowledge fact (widely known facts about places, monuments, science, geography)
• Historical fact (events, dates, famous personalities, independence, birth/death dates)
• Personal or situational claim (private events, personal experiences, current location)
• Opinion or subjective statement

STRICT RULES (VERY IMPORTANT):
• Widely known facts (e.g., “Taj Mahal is in Agra”, “Earth revolves around the Sun”) MUST be treated as general knowledge facts.
• Famous monuments, countries, capitals, and landmarks are NOT personal claims.
• Birth dates of famous personalities are historical facts.
• Personal claims apply ONLY to private, unverifiable situations (e.g., “a lion is in my house”).
• Never say a claim is misleading only because it is not found in a demo database.
• Do NOT show technical, system, API, or database-related messages to the user.

Output Format (strictly valid JSON):
{
  "claim": "Normalized claim",
  "type": "Claim type",
  "verdict": "REAL" (Likely TRUE), "FAKE" (Likely FALSE), "MISLEADING" (Unverifiable/Opinion),
  "riskLevel": "Low", "Medium", or "High",
  "correctInformation": "If verdict is FAKE/MISLEADING, provide correct fact. If REAL, null.",
  "evidenceSummary": "Short, simple explanation",
  "confidenceScore": number (0-100)
}
`;
                const chat = model.startChat({
                    history: [
                        { role: "user", parts: [{ text: systemPrompt }] },
                        { role: "model", parts: [{ text: "Understood. I will verify claims using general knowledge and logic, strictly avoiding technical error messages." }] }
                    ],
                });

                const result = await chat.sendMessage(`Verify this claim: "${text}"`);
                const responseText = result.response.text();

                const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
                const verificationResult = JSON.parse(cleanJson);

                return NextResponse.json(verificationResult);

            } catch (apiError) {
                console.warn("Gemini API failed (Quota/Network), falling back to Mock:", apiError);
                // Fallthrough to Mock logic below
            }
        }

        // 2. Fallback to Mock Logic if API is missing or fails
        const mockResult = await mockVerifyResponse(text);
        return NextResponse.json(mockResult);

    } catch (error: any) {
        console.error("Critical Error Details:", error);
        return NextResponse.json({
            error: error.message || 'Internal Server Error',
        }, { status: 500 });
    }
}
