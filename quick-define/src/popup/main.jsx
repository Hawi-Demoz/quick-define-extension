import React from 'react'
import { createRoot } from 'react-dom/client'

function App() {
  return (
    <div style={{ padding: 16, fontFamily: 'sans-serif', width: 280 }}>
      <h3>Quick Define</h3>
      <p>Select a word on any page and press <b>Alt+D</b> to see its meaning.</p>
      <p>Or right-click a word and choose <i>Define</i>.</p>
      <p style={{ fontSize: 12, opacity: 0.7 }}>
        Change shortcut: chrome://extensions/shortcuts
      </p>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
