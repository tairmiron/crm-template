import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import Shell from './shell/Shell.jsx';
import './config/theme.css';
import './ui/ui.css';

createRoot(document.getElementById('root')).render(<HashRouter><Shell /></HashRouter>);
