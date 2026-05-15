from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from app.api.endpoints import websockets, meetings

app = FastAPI(title="Meet-Companion API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For Chrome extension
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(websockets.router, prefix="/ws", tags=["websockets"])
app.include_router(meetings.router, prefix="/api/meetings", tags=["meetings"])

@app.get("/")
def read_root():
    return {"status": "running", "message": "Meet-Companion Backend is up"}
