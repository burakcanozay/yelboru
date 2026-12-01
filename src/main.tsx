import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

const isAdminHash =
  window.location.hash === '#/yelboruadmingiris' ||
  window.location.hash.startsWith('#/yelboruadmingiris/');

if ('scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

if (window.location.hash && !isAdminHash) {
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
}

if (!isAdminHash) {
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
