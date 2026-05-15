let mediaRecorder: MediaRecorder | null = null;
let webSocket: WebSocket | null = null;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.target !== 'offscreen') return;

  switch (message.type) {
    case 'START_RECORDING':
      startRecording(message.streamId);
      break;
    case 'STOP_RECORDING':
      stopRecording();
      break;
  }
  sendResponse({ success: true });
});

async function startRecording(streamId: string) {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        mandatory: {
          chromeMediaSource: 'tab',
          chromeMediaSourceId: streamId,
        }
      } as any
    });

    // Connect to WebSocket Backend
    webSocket = new WebSocket('ws://localhost:8000/ws/audio');
    
    webSocket.onopen = () => {
      console.log('WebSocket connection opened');
      
      let isRecordingActive = true;
      
      const recordChunk = () => {
        if (!isRecordingActive || webSocket?.readyState !== WebSocket.OPEN) return;
        
        mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });
        
        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0 && webSocket?.readyState === WebSocket.OPEN) {
            webSocket.send(event.data);
          }
        };

        mediaRecorder.start();
        
        setTimeout(() => {
          if (mediaRecorder?.state === 'recording') {
            mediaRecorder.stop();
            recordChunk();
          }
        }, 10000); // 10 second chunks
      };

      recordChunk();
    };

    webSocket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'transcript') {
        // Forward transcript back to background or content script
        chrome.runtime.sendMessage({
          type: 'TRANSCRIPT_RECEIVED',
          text: data.text
        });
      }
    };

  } catch (err) {
    console.error('Error starting tab capture:', err);
  }
}

function stopRecording() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
    mediaRecorder.stream.getTracks().forEach(track => track.stop());
  }
  if (webSocket && webSocket.readyState === WebSocket.OPEN) {
    webSocket.close();
  }
}
