import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { LanguageProvider } from './context/LanguageContext';
import { DesignerProvider } from './context/DesignerContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <DesignerProvider>
          <App />
        </DesignerProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>,
);
