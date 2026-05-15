import React from 'react';
import ReactDOM from 'react-dom/client';
import '../index.css';

const Dashboard = () => {
  return (
    <div className="min-h-screen p-8 max-w-4xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
          Meeting History
        </h1>
        <p className="text-slate-400 mt-2">View and search your past AI meeting summaries.</p>
      </header>
      
      <main>
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <p className="text-slate-500 text-center py-10">No past meetings found. Join a meeting to start recording.</p>
        </div>
      </main>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Dashboard />
  </React.StrictMode>
);
