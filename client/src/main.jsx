import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { ThemeProvider } from './theme.jsx';
import { AuthProvider } from './AuthContext.jsx';
import { PlayerProvider } from './PlayerContext.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <PlayerProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </PlayerProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </React.StrictMode>
);

// Register the service worker for PWA install + offline support (production only).
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((reg) => {
        // When a new service worker takes over, reload so the user sees the latest build.
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          window.location.reload();
        });
        // Check for updates on return to the page.
        reg.update();
      })
      .catch(() => {});
  });
}
