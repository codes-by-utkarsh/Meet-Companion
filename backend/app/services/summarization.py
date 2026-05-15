import os
import json
from openai import AsyncOpenAI
import asyncio

client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY", "dummy_key_for_build"))

async def generate_summary(transcript: str) -> dict:
    if not transcript.strip():
        return {
            "meeting_title": "Untitled Meeting",
            "participants": [],
            "summary": "No transcript available.",
            "action_items": [],
            "decisions": [],
            "risks": [],
            "follow_ups": [],
            "timeline": [],
            "keywords": []
        }

    prompt = f"""
    Analyze the following meeting transcript and provide a structured JSON output with the exact schema below.
    
    SCHEMA:
    {{
      "meeting_title": "",
      "participants": [],
      "summary": "",
      "action_items": [],
      "decisions": [],
      "risks": [],
      "follow_ups": [],
      "timeline": [],
      "keywords": []
    }}
    
    TRANSCRIPT:
    {transcript}
    """

    try:
        response = await client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "You are a professional AI meeting assistant. Always output valid JSON strictly matching the requested schema. No markdown formatting."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"}
        )
        content = response.choices[0].message.content
        return json.loads(content)
    except Exception as e:
        print(f"Summarization error: {e}")
        return {
            "meeting_title": "Processing Error",
            "participants": [],
            "summary": "Failed to generate summary due to an error.",
            "action_items": [],
            "decisions": [],
            "risks": [],
            "follow_ups": [],
            "timeline": [],
            "keywords": []
        }
