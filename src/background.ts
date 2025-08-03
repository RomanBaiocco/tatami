interface Message {
  action: 'startSelection' | 'stopSelection' | 'elementSelected' | 'captureScreenshot' | 'copyToClipboard';
  selector?: string;
  tagName?: string;
  text?: string;
  attributes?: Record<string, string>;
  elementRect?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  imageData?: string;
  htmlContent?: string;
}

chrome.runtime.onMessage.addListener((request: Message, sender, sendResponse) => {
  if (request.action === 'elementSelected') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, request);
      }
    });
  } else if (request.action === 'captureScreenshot') {
    handleScreenshotCapture(request, sender).then(() => {
      sendResponse({ success: true });
    }).catch(error => {
      console.error('Screenshot error:', error);
      sendResponse({ success: false, error: error.message });
    });
    return true; // Keep the message channel open for async response
  }
});

async function handleScreenshotCapture(request: Message, sender: chrome.runtime.MessageSender) {
  try {
    console.log('🎯 Background: Received screenshot request');
    console.log('📊 Tab info:', { tabId: sender.tab?.id, windowId: sender.tab?.windowId });
    
    if (!sender.tab?.id) {
      console.error('❌ No tab ID available');
      return;
    }
    
    // Capture the entire tab
    console.log('📷 Capturing visible tab...');
    const dataUrl = await chrome.tabs.captureVisibleTab(sender.tab.windowId, { format: 'png' });
    console.log('✅ Tab captured, data URL length:', dataUrl.length);
    
    // Crop the image to the element bounds
    if (request.elementRect) {
      console.log('✂️ Cropping image to element bounds:', request.elementRect);
      const croppedBlob = await cropImage(dataUrl, request.elementRect);
      console.log('✅ Image cropped, blob size:', croppedBlob.size, 'bytes');
      
      // Convert blob to data URL and send back to content script
      const reader = new FileReader();
      const croppedDataUrl = await new Promise<string>((resolve) => {
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(croppedBlob);
      });
      
      console.log('📤 Sending cropped image back to content script');
      // Send the cropped image back to content script for clipboard copy
      chrome.tabs.sendMessage(sender.tab.id, {
        action: 'copyToClipboard',
        imageData: croppedDataUrl
      });
      
      console.log('🎉 Screenshot process completed successfully!');
    }
  } catch (error) {
    console.error('❌ Error in screenshot capture:', error);
    throw error;
  }
}

async function cropImage(dataUrl: string, rect: { x: number; y: number; width: number; height: number }): Promise<Blob> {
  return new Promise((resolve, reject) => {
    // Create an offscreen canvas for cropping
    const canvas = new OffscreenCanvas(rect.width, rect.height);
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      reject(new Error('Could not get canvas context'));
      return;
    }
    
    // Load the image using createImageBitmap (works in service workers)
    fetch(dataUrl)
      .then(response => response.blob())
      .then(blob => createImageBitmap(blob))
      .then(imageBitmap => {
        // Draw the cropped portion
        ctx.drawImage(imageBitmap, rect.x, rect.y, rect.width, rect.height, 0, 0, rect.width, rect.height);
        
        // Convert to blob
        return canvas.convertToBlob({ type: 'image/png' });
      })
      .then(blob => resolve(blob))
      .catch(error => reject(error));
  });
}

// Removed copyImageToClipboard - now handled in content script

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