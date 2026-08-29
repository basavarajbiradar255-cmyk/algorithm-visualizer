import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { VisualizerProvider } from './context/VisualizerContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <VisualizerProvider>
      <App />
    </VisualizerProvider>
  </React.StrictMode>
);
