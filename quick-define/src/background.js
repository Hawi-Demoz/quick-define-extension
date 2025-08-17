// Runs in the background (not on the page itself)
// Handles right-click menu + keyboard shortcuts

// Add context menu on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'lookup-selection',
    title: 'Define "%s"',
    contexts: ['selection'], // only show when text is selected
  })
})

// Handle context menu click
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'lookup-selection' && tab?.id) {
    // Send message to the content script on that tab
    chrome.tabs.sendMessage(tab.id, {
      type: 'LOOKUP',
      payload: info.selectionText,
    })
  }
})

// Handle Alt+D command
chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'lookup-selected-word') {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    if (tab?.id) {
      chrome.tabs.sendMessage(tab.id, { type: 'LOOKUP' })
    }
  }
})
