import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { startScroll } from './scroll.js'
import './styles.css'

startScroll()

createRoot(document.getElementById('root')).render(<App />)
