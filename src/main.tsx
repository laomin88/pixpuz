import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { getPlatformAdapter } from './platform';

const platformAdapter = getPlatformAdapter();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App platformAdapter={platformAdapter} />
  </StrictMode>,
);
