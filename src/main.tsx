import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { PriceProvider } from '@/lib/prices';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PriceProvider>
      <App />
    </PriceProvider>
  </StrictMode>
);
