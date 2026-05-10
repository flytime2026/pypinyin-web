/* pypinyin Chrome Extension - Background Service Worker (Manifest V3) */

const API_BASE = "http://localhost:5000/api/convert";

// Create context menu on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "pypinyin-convert",
    title: "Convert to Pinyin",
    contexts: ["selection"],
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "pypinyin-convert" && info.selectionText) {
    convertSelection(info.selectionText, tab);
  }
});

// Convert selected text and show result
async function convertSelection(text, tab) {
  try {
    const resp = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, format: "tone" }),
    });

    if (!resp.ok) throw new Error(`Server error: ${resp.status}`);

    const data = await resp.json();

    // Show result via a notification or inject into page
    const pinyinText = data.result;

    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (original, pinyin) => {
        alert(`Original: ${original}\nPinyin: ${pinyin}`);
      },
      args: [text, pinyinText],
    });
  } catch (err) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (msg) => alert(`pypinyin Error: ${msg}`),
      args: [err.message],
    });
  }
}
