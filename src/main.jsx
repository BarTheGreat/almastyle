import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// A product photo that won't load (blocked, or taken down) becomes a plain tile instead of a broken image
const BLANK = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="#F0E2CC"/><path d="M14 20h20v14H14zM18 20a6 6 0 0 1 12 0" fill="none" stroke="#C9573A" stroke-width="2"/></svg>');
window.addEventListener('error', (e) => {
  if (e.target instanceof HTMLImageElement && e.target.src !== BLANK) e.target.src = BLANK;
}, true);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
