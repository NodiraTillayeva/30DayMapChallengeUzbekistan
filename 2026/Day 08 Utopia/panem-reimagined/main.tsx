import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Day08Page } from './ui/Day08Page'
import './styles/global.css'

const root = document.getElementById('root')

if (!root) throw new Error('Missing #root element')

createRoot(root).render(
  <StrictMode>
    <Day08Page />
  </StrictMode>,
)
