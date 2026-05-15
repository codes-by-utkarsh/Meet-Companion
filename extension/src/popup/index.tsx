import React from 'react';
import ReactDOM from 'react-dom/client';
import '../index.css';
import { Settings, Mic, StopCircle, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

const Popup = () => {
  const [isRecording, setIsRecording] = React.useState(false);

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    // Real implementation would message background script to start/stop
    chrome.runtime.sendMessage({ action: isRecording ? 'STOP_RECORDING' : 'START_RECORDING' });
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-white p-4">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
          Meet Companion
        </h1>
        <button className="p-2 hover:bg-slate-800 rounded-full transition-colors">
          <Settings size={20} className="text-slate-400" />
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center">
        <motion.div
          animate={{ scale: isRecording ? [1, 1.1, 1] : 1 }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="relative"
        >
          <button
            onClick={toggleRecording}
            className={`w-32 h-32 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${
              isRecording
                ? 'bg-red-500/20 text-red-500 shadow-red-500/50'
                : 'bg-indigo-500/20 text-indigo-500 shadow-indigo-500/50 hover:bg-indigo-500/30'
            }`}
          >
            {isRecording ? <StopCircle size={48} /> : <Mic size={48} />}
          </button>
          
          {isRecording && (
            <div className="absolute -inset-4 border-2 border-red-500/30 rounded-full animate-ping" />
          )}
        </motion.div>

        <div className="mt-8 text-center">
          <h2 className="text-2xl font-semibold mb-2">
            {isRecording ? 'Recording Active' : 'Ready to Record'}
          </h2>
          <p className="text-slate-400 text-sm">
            {isRecording
              ? 'Capturing meeting audio and transcribing...'
              : 'Join a meeting to start automatic capture.'}
          </p>
        </div>

        {isRecording && (
          <div className="mt-8 w-full bg-slate-900 rounded-lg p-4 border border-slate-800">
            <div className="flex items-center gap-2 mb-2 text-sm text-slate-300">
              <Activity size={16} className="text-green-400" />
              <span>Live Transcript</span>
            </div>
            <p className="text-slate-500 text-sm italic">
              "So as we discussed earlier, the main feature..."
            </p>
          </div>
        )}
      </main>
      
      <footer className="mt-auto pt-4 border-t border-slate-800">
        <button className="w-full py-2 bg-slate-800 hover:bg-slate-700 rounded-md text-sm font-medium transition-colors"
                onClick={() => chrome.tabs.create({ url: 'src/dashboard/index.html' })}>
          Open Dashboard
        </button>
      </footer>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Popup />
  </React.StrictMode>
);
