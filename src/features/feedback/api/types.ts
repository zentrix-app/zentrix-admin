export enum FeedbackKind {
  BUG = 'BUG',
  IDEA = 'IDEA'
}

export enum PickedElementType {
  TAB = 'TAB',
  FIELD = 'FIELD',
  BUTTON = 'BUTTON',
  LINK = 'LINK',
  CELL = 'CELL',
  HEADING = 'HEADING',
  SECTION = 'SECTION',
  OTHER = 'OTHER'
}

// Where the element is, never what it says: text on these screens can be a member or an amount
export interface PickedElement {
  type: PickedElementType;
  selector: string;
  // "x,y widthxheight" in CSS pixels
  position: string;
}

export interface PageLocation {
  // Pathname plus the open tab and filters that hold no data
  path: string;
  // Shown in the form only, never sent
  title: string;
}

// An element with the page it was picked on, as the admin may navigate before sending
export interface FeedbackTarget {
  element: PickedElement;
  page: PageLocation;
}

export interface FeedbackDraft {
  kind: FeedbackKind;
  message: string;
}

export interface FeedbackPayload extends FeedbackDraft {
  pagePath: string;
  viewport: string;
  element?: PickedElement;
}

export interface FeedbackResult {
  issueNumber: number;
}
