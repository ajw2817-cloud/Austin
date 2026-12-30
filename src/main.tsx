import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { PriceProvider } from '@/lib/prices';
import { LanguageProvider } from '@/lib/language';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <PriceProvider>
        <App />
      </PriceProvider>
    </LanguageProvider>
  </StrictMode>
);
