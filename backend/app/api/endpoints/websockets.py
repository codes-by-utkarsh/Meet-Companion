from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import json
import asyncio
from app.services.audio_processing import process_audio_chunk
from app.services.transcription import transcribe_audio

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

manager = ConnectionManager()

@router.websocket("/audio")
async def audio_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    print("WebSocket connection established")
    try:
        while True:
            data = await websocket.receive_bytes()
            print(f"Received audio chunk of size: {len(data)} bytes")
            transcript = await process_and_transcribe(data)
            print(f"Transcript generated: '{transcript}'")
            if transcript:
                await manager.send_personal_message(json.dumps({
                    "type": "transcript",
                    "text": transcript
                }), websocket)
    except WebSocketDisconnect:
        print("WebSocket disconnected")
        manager.disconnect(websocket)
    except Exception as e:
        print(f"Error in websocket loop: {e}")

async def process_and_transcribe(audio_bytes: bytes) -> str:
    print("Saving chunk to file...")
    file_path = await process_audio_chunk(audio_bytes)
    if file_path:
        print(f"File saved to {file_path}, transcribing...")
        # Since transcribe_audio is blocking (CPU intensive), it should be run in a threadpool to not block the async event loop
        text = await asyncio.to_thread(transcribe_audio, file_path)
        return text
    return ""
