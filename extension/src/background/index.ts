let recordingTabId: number | null = null;
let creating: Promise<void> | null = null;

async function setupOffscreenDocument(path: string) {
  // Check all windows
  const offscreenUrl = chrome.runtime.getURL(path);
  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: [chrome.runtime.ContextType.OFFSCREEN_DOCUMENT],
    documentUrls: [offscreenUrl]
  });

  if (existingContexts.length > 0) {
    return;
  }

  // Create document
  if (creating) {
    await creating;
  } else {
    creating = chrome.offscreen.createDocument({
      url: path,
      reasons: [chrome.offscreen.Reason.USER_MEDIA],
      justification: 'Recording tab audio for meeting transcription',
    });
    await creating;
    creating = null;
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'START_RECORDING') {
    startRecording()
      .then(() => sendResponse({ success: true }))
      .catch((e) => sendResponse({ success: false, error: e.message }));
    return true; // async
  } else if (message.action === 'STOP_RECORDING') {
    stopRecording()
      .then(() => sendResponse({ success: true }));
    return true;
  } else if (message.type === 'TRANSCRIPT_RECEIVED') {
    // Send transcript to content script to display in floating UI
    if (recordingTabId) {
      chrome.tabs.sendMessage(recordingTabId, {
        type: 'TRANSCRIPT_RECEIVED',
        text: message.text
      }).catch(() => {});
    }
  }
});

async function startRecording() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) return;

  recordingTabId = tab.id;

  // Get stream ID for the tab
  const streamId = await new Promise<string>((resolve) => {
    chrome.tabCapture.getMediaStreamId({ targetTabId: tab.id }, (id) => resolve(id));
  });

  await setupOffscreenDocument('src/offscreen/index.html');

  await chrome.runtime.sendMessage({
    target: 'offscreen',
    type: 'START_RECORDING',
    streamId
  });
}

async function stopRecording() {
  await chrome.runtime.sendMessage({
    target: 'offscreen',
    type: 'STOP_RECORDING'
  });
  recordingTabId = null;
  
  // Close offscreen document
  await chrome.offscreen.closeDocument();
}
