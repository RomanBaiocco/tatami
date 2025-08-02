let isSelecting = false;
let selectedElement = null;

const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const status = document.getElementById('status');
const result = document.getElementById('result');
const selectorText = document.getElementById('selectorText');
const copyBtn = document.getElementById('copyBtn');

function updateUI(selecting) {
  isSelecting = selecting;
  startBtn.disabled = selecting;
  stopBtn.disabled = !selecting;
  
  if (selecting) {
    status.textContent = 'Click on any element to select it (Press ESC to cancel)';
    status.className = 'status active';
    result.style.display = 'none';
  } else {
    status.textContent = 'Click "Start Selecting" to begin';
    status.className = 'status inactive';
  }
}

function displayResult(elementData) {
  selectedElement = elementData;
  
  selectorText.innerHTML = `
    <strong>Selector:</strong> ${elementData.selector}<br>
    <strong>Tag:</strong> ${elementData.tagName}<br>
    <strong>Text:</strong> ${elementData.text ? elementData.text.substring(0, 50) + '...' : 'No text'}
  `;
  
  result.style.display = 'block';
}

startBtn.addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    await chrome.tabs.sendMessage(tab.id, { action: 'startSelection' });
    updateUI(true);
  } catch (error) {
    console.error('Error starting selection:', error);
  }
});

stopBtn.addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    await chrome.tabs.sendMessage(tab.id, { action: 'stopSelection' });
    updateUI(false);
  } catch (error) {
    console.error('Error stopping selection:', error);
  }
});

copyBtn.addEventListener('click', () => {
  if (selectedElement) {
    navigator.clipboard.writeText(selectedElement.selector).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyBtn.textContent = 'Copy Selector';
      }, 1000);
    });
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'elementSelected') {
    updateUI(false);
    displayResult(request);
  }
});

updateUI(false);