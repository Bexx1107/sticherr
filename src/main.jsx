import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import '../ui/matte-ceramic/styles.css'
import './styles/matte-ceramic-tokens.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
