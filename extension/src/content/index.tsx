import React from 'react';
import { createRoot } from 'react-dom/client';
import { ContentUI } from './ContentUI';
// We should import our styles here. 
// Vite plugin will handle CSS injection or we can do it manually.
import '../index.css';

function init() {
  const container = document.createElement('div');
  container.id = 'meet-companion-root';
  document.body.appendChild(container);

  // For a production app, use shadow DOM here to isolate styles
  // const shadow = container.attachShadow({ mode: 'open' });
  // const rootContainer = document.createElement('div');
  // shadow.appendChild(rootContainer);

  const root = createRoot(container);
  root.render(<ContentUI />);
}

// Simple logic to detect if we are in a meeting URL
const url = window.location.href;
if (
  url.includes('meet.google.com') ||
  url.includes('zoom.us') ||
  url.includes('teams.microsoft.com') ||
  url.includes('vimeo.com')
) {
  init();
}
