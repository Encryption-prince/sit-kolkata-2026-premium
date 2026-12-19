import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import Certificates from './components/Certificates.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {window.location.pathname === '/certificates' ? <Certificates /> : <App />}
  </React.StrictMode>,
);
