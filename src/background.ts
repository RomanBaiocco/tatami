interface Message {
  action: 'startSelection' | 'stopSelection' | 'elementSelected';
  selector?: string;
  tagName?: string;
  text?: string;
  attributes?: Record<string, string>;
}

chrome.runtime.onMessage.addListener((request: Message, sender, sendResponse) => {
  if (request.action === 'elementSelected') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, request);
      }
    });
  }
});

chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    chrome.tabs.sendMessage(tab.id, { action: 'startSelection' } as Message);
  }
});

chrome.commands.onCommand.addListener((command) => {
  console.log('Command received:', command);
  if (command === 'start-selection') {
    console.log('Starting element selection via keyboard shortcut');
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        console.log('Sending message to tab:', tabs[0].id);
        chrome.tabs.sendMessage(tabs[0].id, { action: 'startSelection' } as Message);
      } else {
        console.log('No active tab found');
      }
    });
  }
});