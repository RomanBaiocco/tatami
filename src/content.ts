interface ElementData {
  selector: string;
  tagName: string;
  text: string;
  attributes: Record<string, string>;
}

interface Message {
  action: 'startSelection' | 'stopSelection' | 'elementSelected';
  selector?: string;
  tagName?: string;
  text?: string;
  attributes?: Record<string, string>;
}

interface SelectionState {
  isSelecting: boolean;
  lastHighlightedElement: Element | null;
  overlay: HTMLElement | null;
}

class ElementSelector {
  private state: SelectionState = {
    isSelecting: false,
    lastHighlightedElement: null,
    overlay: null
  };

  constructor() {
    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.handleClick = this.handleClick.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.setupMessageListener();
  }

  private createOverlay(): void {
    this.state.overlay = document.createElement('div');
    this.state.overlay.id = 'element-selector-overlay';
    this.state.overlay.style.cssText = `
      position: absolute;
      pointer-events: none;
      z-index: 2147483647;
      border: 2px solid #007acc;
      background-color: rgba(0, 122, 204, 0.1);
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      display: none;
    `;
    document.body.appendChild(this.state.overlay);
  }

  private removeOverlay(): void {
    if (this.state.overlay) {
      this.state.overlay.remove();
      this.state.overlay = null;
    }
  }

  private highlightElement(element: Element): void {
    if (!this.state.overlay) return;
    
    const rect = element.getBoundingClientRect();
    const scrollX = window.pageXOffset || document.documentElement.scrollLeft;
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;
    
    // Account for border width in positioning
    const borderWidth = 2;
    
    this.state.overlay.style.left = (rect.left + scrollX - borderWidth) + 'px';
    this.state.overlay.style.top = (rect.top + scrollY - borderWidth) + 'px';
    this.state.overlay.style.width = (rect.width + borderWidth * 2) + 'px';
    this.state.overlay.style.height = (rect.height + borderWidth * 2) + 'px';
    this.state.overlay.style.display = 'block';
  }

  private getElementSelector(element: Element): string {
    const htmlElement = element as HTMLElement;
    
    if (htmlElement.id) {
      return `#${htmlElement.id}`;
    }
    
    if (htmlElement.className) {
      const classes = htmlElement.className.split(' ').filter(c => c.trim());
      if (classes.length > 0) {
        return `${element.tagName.toLowerCase()}.${classes.join('.')}`;
      }
    }
    
    let selector = element.tagName.toLowerCase();
    const parent = element.parentElement;
    
    if (parent) {
      const siblings = Array.from(parent.children).filter(child => 
        child.tagName === element.tagName
      );
      
      if (siblings.length > 1) {
        const index = siblings.indexOf(element) + 1;
        selector += `:nth-of-type(${index})`;
      }
      
      const parentSelector = this.getElementSelector(parent);
      if (parentSelector !== 'html' && parentSelector !== 'body') {
        selector = `${parentSelector} > ${selector}`;
      }
    }
    
    return selector;
  }

  private handleMouseMove(event: MouseEvent): void {
    if (!this.state.isSelecting) return;
    
    event.preventDefault();
    event.stopPropagation();
    
    const element = event.target as Element;
    if (element === this.state.lastHighlightedElement) return;
    
    this.state.lastHighlightedElement = element;
    this.highlightElement(element);
  }

  private handleClick(event: MouseEvent): void {
    if (!this.state.isSelecting) return;
    
    event.preventDefault();
    event.stopPropagation();
    
    const element = event.target as HTMLElement;
    const selector = this.getElementSelector(element);
    
    console.log('Selected element:', element);
    console.log('CSS Selector:', selector);
    
    this.stopSelecting();
    
    const attributes: Record<string, string> = {};
    Array.from(element.attributes).forEach(attr => {
      attributes[attr.name] = attr.value;
    });
    
    const elementData: ElementData = {
      selector,
      tagName: element.tagName,
      text: element.textContent?.substring(0, 100) || '',
      attributes
    };
    
    chrome.runtime.sendMessage({
      action: 'elementSelected',
      ...elementData
    } as Message);
  }

  private handleKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.stopSelecting();
    }
  }

  public startSelecting(): void {
    if (this.state.isSelecting) return;
    
    this.state.isSelecting = true;
    this.createOverlay();
    
    document.addEventListener('mousemove', this.handleMouseMove, true);
    document.addEventListener('click', this.handleClick, true);
    document.addEventListener('keydown', this.handleKeyDown, true);
    
    document.body.style.cursor = 'crosshair';
  }

  public stopSelecting(): void {
    if (!this.state.isSelecting) return;
    
    this.state.isSelecting = false;
    this.removeOverlay();
    
    document.removeEventListener('mousemove', this.handleMouseMove, true);
    document.removeEventListener('click', this.handleClick, true);
    document.removeEventListener('keydown', this.handleKeyDown, true);
    
    document.body.style.cursor = '';
    this.state.lastHighlightedElement = null;
  }

  private setupMessageListener(): void {
    chrome.runtime.onMessage.addListener((request: Message, sender, sendResponse) => {
      if (request.action === 'startSelection') {
        this.startSelecting();
        sendResponse({ success: true });
      } else if (request.action === 'stopSelection') {
        this.stopSelecting();
        sendResponse({ success: true });
      }
    });
  }
}

const elementSelector = new ElementSelector();

document.addEventListener('DOMContentLoaded', () => {
  console.log('Element Selector extension loaded');
});