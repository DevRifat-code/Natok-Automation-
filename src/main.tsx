import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Safely catch benign Vite HMR WebSocket disconnects in iframe/proxy environments
window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason;
  const message = (reason && (reason.message || String(reason))) || '';
  if (message.includes('WebSocket') || message.includes('websocket')) {
    event.preventDefault();
  }
});

createRoot(document.getElementById('root')!).render(<App />);
