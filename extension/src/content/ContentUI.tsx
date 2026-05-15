import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, X, ChevronUp, ChevronDown } from 'lucide-react';

export const ContentUI = () => {
  const [transcripts, setTranscripts] = useState<string[]>([]);
  const [minimized, setMinimized] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const handleMessage = (msg: any) => {
      if (msg.type === 'TRANSCRIPT_RECEIVED') {
        setTranscripts(prev => [...prev.slice(-4), msg.text]); // Keep last 5
      }
    };
    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, []);

  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-6 right-6 z-[999999] font-sans"
    >
      <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700/50 rounded-xl shadow-2xl text-white w-80 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50 bg-slate-800/50">
          <div className="flex items-center gap-2">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </div>
            <span className="font-medium text-sm">Meeting Assistant</span>
          </div>
          <div className="flex items-center gap-1 text-slate-400">
            <button onClick={() => setMinimized(!minimized)} className="p-1 hover:text-white transition-colors">
              {minimized ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            <button onClick={() => setVisible(false)} className="p-1 hover:text-red-400 transition-colors">
              <X size={16} />
            </button>
          </div>
        </div>
        
        <AnimatePresence>
          {!minimized && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              className="p-4"
            >
              <div className="space-y-3 max-h-60 overflow-y-auto custom-scrollbar">
                {transcripts.length === 0 ? (
                  <p className="text-sm text-slate-500 italic text-center py-4">Listening...</p>
                ) : (
                  transcripts.map((t, i) => (
                    <div key={i} className="text-sm text-slate-300 bg-slate-800/50 p-3 rounded-lg border border-slate-700/30">
                      {t}
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
