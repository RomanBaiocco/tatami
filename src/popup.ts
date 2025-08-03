interface ElementData {
  selector: string;
  tagName: string;
  text: string;
  attributes: Record<string, string>;
}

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

class PopupController {
  private isSelecting = false;
  private selectedElement: ElementData | null = null;

  private readonly startBtn = document.getElementById('startBtn') as HTMLButtonElement;
  private readonly stopBtn = document.getElementById('stopBtn') as HTMLButtonElement;
  private readonly status = document.getElementById('status') as HTMLDivElement;
  private readonly result = document.getElementById('result') as HTMLDivElement;
  private readonly selectorText = document.getElementById('selectorText') as HTMLDivElement;
  private readonly copyBtn = document.getElementById('copyBtn') as HTMLButtonElement;

  constructor() {
    this.setupEventListeners();
    this.setupMessageListener();
    this.updateUI(false);
  }

  private updateUI(selecting: boolean): void {
    this.isSelecting = selecting;
    this.startBtn.disabled = selecting;
    this.stopBtn.disabled = !selecting;
    
    if (selecting) {
      this.status.textContent = 'Click on any element to select it (Press ESC to cancel)';
      this.status.className = 'status active';
      this.result.style.display = 'none';
    } else {
      this.status.textContent = 'Click "Start Selecting" to begin';
      this.status.className = 'status inactive';
    }
  }

  private displayResult(elementData: ElementData): void {
    this.selectedElement = elementData;
    
    this.selectorText.innerHTML = `
      <strong>Selector:</strong> ${elementData.selector}<br>
      <strong>Tag:</strong> ${elementData.tagName}<br>
      <strong>Text:</strong> ${elementData.text ? elementData.text.substring(0, 50) + '...' : 'No text'}
    `;
    
    this.result.style.display = 'block';
  }

  private async sendMessageToActiveTab(message: Message): Promise<void> {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab.id) {
        await chrome.tabs.sendMessage(tab.id, message);
      }
    } catch (error) {
      console.error('Error sending message to tab:', error);
    }
  }

  private setupEventListeners(): void {
    this.startBtn.addEventListener('click', async () => {
      await this.sendMessageToActiveTab({ action: 'startSelection' });
      this.updateUI(true);
    });

    this.stopBtn.addEventListener('click', async () => {
      await this.sendMessageToActiveTab({ action: 'stopSelection' });
      this.updateUI(false);
    });

    this.copyBtn.addEventListener('click', () => {
      if (this.selectedElement) {
        navigator.clipboard.writeText(this.selectedElement.selector).then(() => {
          this.copyBtn.textContent = 'Copied!';
          setTimeout(() => {
            this.copyBtn.textContent = 'Copy Selector';
          }, 1000);
        });
      }
    });
  }

  private setupMessageListener(): void {
    chrome.runtime.onMessage.addListener((request: Message) => {
      if (request.action === 'elementSelected') {
        this.updateUI(false);
        this.displayResult(request as ElementData);
      }
    });
  }
}

new PopupController();