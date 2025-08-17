import React, { useEffect } from 'react'
import { createRoot } from 'react-dom/client'

let host, root

// Mount a shadow DOM so our styles don’t clash with page CSS
function ensureMount() {
  if (!host) {
    host = document.createElement('div')
    host.style.position = 'fixed'
    host.style.zIndex = '999999'
    document.body.appendChild(host)

    const shadow = host.attachShadow({ mode: 'open' })
    const mount = document.createElement('div')
    shadow.appendChild(mount)
    root = createRoot(mount)

    const style = document.createElement('style')
    style.textContent = `
      .card { background: white; color: black; padding: 12px;
        border-radius: 8px; max-width: 320px; 
        box-shadow: 0 2px 12px rgba(0,0,0,0.2); font-family: sans-serif; }
      .title { font-weight: bold; margin-bottom: 6px; }
      .close { float: right; cursor: pointer; }
      .error { color: red; }
    `
    shadow.appendChild(style)
  }
}

// Fetch definition from dictionary API
async function fetchDefinition(word) {
  const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Not found')
  const data = await res.json()
  return data[0]?.meanings[0]?.definitions[0]?.definition || 'No definition found.'
}

function Tooltip({ x, y, word, onClose }) {
  const [state, setState] = React.useState({ loading: true, def: '', error: '' })

  useEffect(() => {
    fetchDefinition(word)
      .then((def) => setState({ loading: false, def, error: '' }))
      .catch(() => setState({ loading: false, def: '', error: 'Not found.' }))
  }, [word])

  host.style.left = `${x}px`
  host.style.top = `${y}px`

  return (
    <div className="card">
      <span className="close" onClick={onClose}>✖</span>
      <div className="title">{word}</div>
      {state.loading && <div>Loading…</div>}
      {state.error && <div className="error">{state.error}</div>}
      {!state.loading && !state.error && <div>{state.def}</div>}
    </div>
  )
}

function showTooltip(word, rect) {
  ensureMount()
  const onClose = () => root.render(null)
  root.render(<Tooltip word={word} x={rect.left} y={rect.bottom + 5} onClose={onClose} />)
}

// Helper: get current selected word + position
function getSelectedWordAndRect() {
  const sel = window.getSelection()
  if (!sel || sel.rangeCount === 0) return null
  const text = sel.toString().trim()
  if (!text) return null
  return { word: text.split(/\s+/)[0], rect: sel.getRangeAt(0).getBoundingClientRect() }
}

// Listen for messages from background.js
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'LOOKUP') {
    if (msg.payload) {
      // Came from context menu
      showTooltip(msg.payload, { left: 100, bottom: 100 })
    } else {
      // Came from keyboard shortcut
      const selection = getSelectedWordAndRect()
      if (selection) showTooltip(selection.word, selection.rect)
    }
  }
})
