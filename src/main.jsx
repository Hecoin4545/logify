import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { LogProvider } from './context/LogContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LogProvider>
      <App />
    </LogProvider>
  </React.StrictMode>,
);
