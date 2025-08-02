import { Message } from './types';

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