import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/tokens.css'
import { initScroll } from './lib/scroll'
import App from './App.jsx'

// Initialise Lenis smooth scroll + GSAP ScrollTrigger sync globally.
// All pages inherit this — no per-page setup needed.
initScroll()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Hot-module reload: destroy + re-init so scroll doesn't double-stack in dev
if (import.meta.hot) {
    import.meta.hot.dispose(() => {
        import('./lib/scroll').then(({ destroyScroll }) => destroyScroll())
    })
}
