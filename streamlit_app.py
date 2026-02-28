import os
import streamlit as st

# Mock verification logic copied from the Next.js API route.
def mock_verify_response(text: str):
    lower_text = text.lower()

    # 1. General Knowledge Examples (Taj Mahal, Sun, Earth)
    if "taj mahal" in lower_text and "agra" in lower_text:
        return {
            "claim": text,
            "type": "General Knowledge Fact",
            "verdict": "REAL",
            "riskLevel": "Low",
            "correctInformation": None,
            "evidenceSummary": "The Taj Mahal is a widely known historic mausoleum located in Agra, India.",
            "confidenceScore": 99,
        }

    if "sun" in lower_text and ("revolves" in lower_text or "earth" in lower_text):
        is_correct = "earth revolves" in lower_text
        return {
            "claim": text,
            "type": "General Knowledge Fact",
            "verdict": "REAL" if is_correct else "FAKE",
            "riskLevel": "Low" if is_correct else "High",
            "correctInformation": None if is_correct else "The Earth revolves around the Sun, not the other way around.",
            "evidenceSummary": "Heliocentrism is a fundamental scientific fact.",
            "confidenceScore": 99,
        }

    if "earth" in lower_text and "flat" in lower_text:
        return {
            "claim": text,
            "type": "General Knowledge Fact",
            "verdict": "FAKE",
            "riskLevel": "High",
            "correctInformation": "The Earth is an oblate spheroid (round).",
            "evidenceSummary": "Scientific consensus and satellite imagery prove the Earth is round.",
            "confidenceScore": 99,
        }

    # 2. Historical Facts (Gandhi, Nehru, Lincoln, Independence)
    if "gandhi" in lower_text and "1869" in lower_text:
        return {
            "claim": text,
            "type": "Historical Fact",
            "verdict": "REAL",
            "riskLevel": "Low",
            "correctInformation": None,
            "evidenceSummary": "Mahatma Gandhi was born on October 2, 1869.",
            "confidenceScore": 99,
        }
    if "nehru" in lower_text and "1889" in lower_text:
        return {
            "claim": text,
            "type": "Historical Fact",
            "verdict": "REAL",
            "riskLevel": "Low",
            "correctInformation": None,
            "evidenceSummary": "Jawaharlal Nehru was born on November 14, 1889.",
            "confidenceScore": 99,
        }
    if "india" in lower_text and "1947" in lower_text:
        return {
            "claim": text,
            "type": "Historical Fact",
            "verdict": "REAL",
            "riskLevel": "Low",
            "correctInformation": None,
            "evidenceSummary": "India gained independence on August 15, 1947.",
            "confidenceScore": 99,
        }

    # 3. Personal/Situational
    if "lion" in lower_text and "house" in lower_text:
        return {
            "claim": text,
            "type": "Personal/Situational",
            "verdict": "MISLEADING",
            "riskLevel": "Low",
            "correctInformation": None,
            "evidenceSummary": "Claims about private situations (like a lion in your house) cannot be verified by public sources.",
            "confidenceScore": 0,
        }

    # Default fallback
    return {
        "claim": text,
        "type": "Unverified Claim",
        "verdict": "MISLEADING",
        "riskLevel": "Medium",
        "correctInformation": None,
        "evidenceSummary": "This claim could not be verified against the demo database or API at this moment.",
        "confidenceScore": 50,
    }


def verify_claim(text: str):
    # In the original JS there was optional Gemini API logic; skip for simplicity.
    return mock_verify_response(text)


def main():
    st.set_page_config(page_title="Fake News Detection", layout="centered")
    st.title("Fake Claim Verifier")

    user_input = st.text_area("Type a claim to check:", height=150)
    if st.button("Verify"):
        if not user_input.strip():
            st.error("Please provide valid text.")
        else:
            result = verify_claim(user_input)
            st.json(result)


if __name__ == "__main__":
    main()
