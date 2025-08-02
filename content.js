let isSelecting = false;
let lastHighlightedElement = null;
let overlay = null;

function createOverlay() {
  overlay = document.createElement('div');
  overlay.id = 'element-selector-overlay';
  overlay.style.cssText = `
    position: absolute;
    pointer-events: none;
    z-index: 999999;
    border: 2px solid #007acc;
    background-color: rgba(0, 122, 204, 0.1);
    box-sizing: border-box;
  `;
  document.body.appendChild(overlay);
}

function removeOverlay() {
  if (overlay) {
    overlay.remove();
    overlay = null;
  }
}

function highlightElement(element) {
  if (!overlay) return;
  
  const rect = element.getBoundingClientRect();
  const scrollX = window.pageXOffset || document.documentElement.scrollLeft;
  const scrollY = window.pageYOffset || document.documentElement.scrollTop;
  
  overlay.style.left = (rect.left + scrollX) + 'px';
  overlay.style.top = (rect.top + scrollY) + 'px';
  overlay.style.width = rect.width + 'px';
  overlay.style.height = rect.height + 'px';
  overlay.style.display = 'block';
}

function hideHighlight() {
  if (overlay) {
    overlay.style.display = 'none';
  }
}

function getElementSelector(element) {
  if (element.id) {
    return `#${element.id}`;
  }
  
  if (element.className) {
    const classes = element.className.split(' ').filter(c => c.trim());
    if (classes.length > 0) {
      return `${element.tagName.toLowerCase()}.${classes.join('.')}`;
    }
  }
  
  let selector = element.tagName.toLowerCase();
  let parent = element.parentElement;
  
  if (parent) {
    const siblings = Array.from(parent.children).filter(child => 
      child.tagName === element.tagName
    );
    
    if (siblings.length > 1) {
      const index = siblings.indexOf(element) + 1;
      selector += `:nth-of-type(${index})`;
    }
    
    const parentSelector = getElementSelector(parent);
    if (parentSelector !== 'html' && parentSelector !== 'body') {
      selector = `${parentSelector} > ${selector}`;
    }
  }
  
  return selector;
}

function handleMouseMove(event) {
  if (!isSelecting) return;
  
  event.preventDefault();
  event.stopPropagation();
  
  const element = event.target;
  if (element === lastHighlightedElement) return;
  
  lastHighlightedElement = element;
  highlightElement(element);
}

function handleClick(event) {
  if (!isSelecting) return;
  
  event.preventDefault();
  event.stopPropagation();
  
  const element = event.target;
  const selector = getElementSelector(element);
  
  console.log('Selected element:', element);
  console.log('CSS Selector:', selector);
  
  stopSelecting();
  
  chrome.runtime.sendMessage({
    action: 'elementSelected',
    selector: selector,
    tagName: element.tagName,
    text: element.textContent?.substring(0, 100) || '',
    attributes: Object.fromEntries(
      Array.from(element.attributes).map(attr => [attr.name, attr.value])
    )
  });
}

function startSelecting() {
  if (isSelecting) return;
  
  isSelecting = true;
  createOverlay();
  
  document.addEventListener('mousemove', handleMouseMove, true);
  document.addEventListener('click', handleClick, true);
  document.addEventListener('keydown', handleKeyDown, true);
  
  document.body.style.cursor = 'crosshair';
}

function stopSelecting() {
  if (!isSelecting) return;
  
  isSelecting = false;
  removeOverlay();
  
  document.removeEventListener('mousemove', handleMouseMove, true);
  document.removeEventListener('click', handleClick, true);
  document.removeEventListener('keydown', handleKeyDown, true);
  
  document.body.style.cursor = '';
  lastHighlightedElement = null;
}

function handleKeyDown(event) {
  if (event.key === 'Escape') {
    event.preventDefault();
    stopSelecting();
  }
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'startSelection') {
    startSelecting();
    sendResponse({ success: true });
  } else if (request.action === 'stopSelection') {
    stopSelecting();
    sendResponse({ success: true });
  }
});

document.addEventListener('DOMContentLoaded', () => {
  console.log('Element Selector extension loaded');
});