import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { NoticesPage } from './NoticesPage';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NoticesPage />
  </StrictMode>,
);
