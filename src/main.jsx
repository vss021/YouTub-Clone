import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App.jsx';
import { createAppRouter } from './app/router.jsx';
import { createQueryClient } from './services/queryClient.js';
import { createStore } from './store/store.js';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App store={createStore()} queryClient={createQueryClient()} router={createAppRouter()} />
  </StrictMode>,
);
