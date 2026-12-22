import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope'
import '@fontsource-variable/unbounded'
import '@fontsource-variable/montserrat'
import '@fontsource-variable/caveat'
import '@fontsource/alex-brush/400.css'
import '@fontsource/bebas-neue/400.css'
import '@fontsource/marcellus/400.css'
import '@fontsource/sacramento/400.css'
import '@fontsource/cinzel/400.css'
import '@fontsource/cinzel/600.css'
import '@fontsource/cinzel/700.css'
import '@fontsource/libre-baskerville/400.css'
import '@fontsource/libre-baskerville/700.css'
import '@fontsource/great-vibes/400.css'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
