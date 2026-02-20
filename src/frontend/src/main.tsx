import React from 'react';
import { createRoot } from 'react-dom/client';
import { view } from '@forge/bridge';
import './styles/globals.css';
import App from './App';

view.theme.enable();

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element #root not found in DOM');

createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
