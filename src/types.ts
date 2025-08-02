export interface ElementData {
  selector: string;
  tagName: string;
  text: string;
  attributes: Record<string, string>;
}

export interface Message {
  action: 'startSelection' | 'stopSelection' | 'elementSelected';
  selector?: string;
  tagName?: string;
  text?: string;
  attributes?: Record<string, string>;
}

export interface SelectionState {
  isSelecting: boolean;
  lastHighlightedElement: Element | null;
  overlay: HTMLElement | null;
}