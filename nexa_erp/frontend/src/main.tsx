import React from 'react'
import ReactDOM from 'react-dom/client'
import { FrappeProvider } from 'frappe-react-sdk'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <FrappeProvider
      url={import.meta.env.VITE_FRAPPE_URL || 'http://localhost:8000'}
      siteName={import.meta.env.VITE_SITE_NAME || 'development.localhost'}
    >
      <App />
    </FrappeProvider>
  </React.StrictMode>
)
