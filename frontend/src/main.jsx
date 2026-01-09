import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import TestPage from './TestPage.jsx'
import './index.css'

// Use TestPage for testing, App for production
const Component = window.location.hostname === 'localhost' ? TestPage : App;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Component />
  </React.StrictMode>,
)
