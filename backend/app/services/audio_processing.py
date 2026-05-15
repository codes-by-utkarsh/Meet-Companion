import aiofiles
import os
import tempfile
import uuid

# We should ideally use ffmpeg for converting audio, here is a simple saver
async def process_audio_chunk(audio_bytes: bytes) -> str | None:
    if not audio_bytes:
        return None
    
    # Save the raw WebM or audio chunk to a temporary file
    temp_dir = tempfile.gettempdir()
    file_path = os.path.join(temp_dir, f"chunk_{uuid.uuid4().hex}.webm")
    
    async with aiofiles.open(file_path, 'wb') as f:
        await f.write(audio_bytes)
    
    return file_path
