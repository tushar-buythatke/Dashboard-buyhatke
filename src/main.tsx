import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { installAuthFetch } from './lib/authToken';

// Attach the auth token to every API request (must run before any fetch).
installAuthFetch();

// Suppress recharts defaultProps warning (known upstream issue, harmless)
const origError = console.error;
console.error = (...args) => {
  const msg = args[0];
  if (typeof msg === 'string' && msg.includes('defaultProps will be removed')) return;
  origError(...args);
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
