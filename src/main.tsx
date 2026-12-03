import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import Panel from './Panel'
import Privacy from './Privacy'
import './styles.css'
import './buttons.css'
import './palette.css'
import './hero-photo.css'
import './atelier.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>{window.location.pathname.replace(/\/$/, '') === '/panel' ? <Panel /> : window.location.pathname.replace(/\/$/, '') === '/privacidad' ? <Privacy /> : <App />}</React.StrictMode>,
)
