from faster_whisper import WhisperModel
import os
import asyncio

# Initialize model on startup
model_size = "base" # Can use small/medium in production
# Run on CPU for compatibility or GPU if available
model = WhisperModel(model_size, device="cpu", compute_type="int8")

def transcribe_audio(file_path: str) -> str:
    try:
        segments, info = model.transcribe(file_path, beam_size=5)
        text = " ".join([segment.text for segment in segments])
        
        # Cleanup file after transcription
        if os.path.exists(file_path):
            os.remove(file_path)
            
        return text.strip()
    except Exception as e:
        print(f"Transcription error: {e}")
        return ""
