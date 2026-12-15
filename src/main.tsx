import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(<App />)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const register = () => { void navigator.serviceWorker.register('/sw.js').catch(console.error) }
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, { once: true })
}
