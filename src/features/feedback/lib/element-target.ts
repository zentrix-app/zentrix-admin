import { PickedElementType, type PickedElement } from '../api/types';
import { SELECTOR_MAX } from '../constants';

// First match wins: a switch or a select trigger is also a <button>
const TYPE_SELECTORS: ReadonlyArray<readonly [PickedElementType, string]> = [
  [PickedElementType.TAB, '[role="tab"]'],
  [
    PickedElementType.FIELD,
    'input, textarea, select, [role="switch"], [role="combobox"], [role="radio"], [role="checkbox"]'
  ],
  [PickedElementType.BUTTON, 'button, [role="button"]'],
  [PickedElementType.LINK, 'a'],
  [PickedElementType.CELL, 'td, th'],
  [PickedElementType.HEADING, 'h1, h2, h3, h4'],
  [PickedElementType.SECTION, 'section']
];
const MEANINGFUL_SELECTOR = TYPE_SELECTORS.filter(([type]) => type !== PickedElementType.SECTION)
  .map(([, selector]) => selector)
  .join(', ');
const PICKER_LAYER_SELECTOR = '[data-feedback-picker]';
// Generated ids contain digits or underscores and change between renders
const STABLE_ID_RE = /^[a-z]+(-[a-z]+)*$/;

// The element a person means at this point: a whole button rather than the icon inside it
export function findElementAt(x: number, y: number): Element | null {
  const hit = document
    .elementsFromPoint(x, y)
    .find((element) => !element.closest(PICKER_LAYER_SELECTOR));
  if (!hit || hit === document.body || hit === document.documentElement) return null;
  return hit.closest(MEANINGFUL_SELECTOR) ?? hit.closest('svg') ?? hit;
}

function positionalStep(element: Element): string {
  let index = 1;
  for (let prev = element.previousElementSibling; prev; prev = prev.previousElementSibling) {
    if (prev.localName === element.localName) index += 1;
  }
  return `${element.localName}:nth-of-type(${index})`;
}

// Ids and positions only. An aria-label would read better, but here it often names a member
export function selectorOf(element: Element): string {
  let selector = '';
  for (
    let node: Element | null = element;
    node && node !== document.body;
    node = node.parentElement
  ) {
    const stable = STABLE_ID_RE.test(node.id);
    const step = stable ? `#${node.id}` : positionalStep(node);
    const next = selector ? `${step} > ${selector}` : step;
    if (next.length > SELECTOR_MAX) break;
    selector = next;
    if (stable) break;
  }
  return selector;
}

export function describeElement(element: Element): PickedElement {
  const { x, y, width, height } = element.getBoundingClientRect();
  const [left, top, w, h] = [x, y, width, height].map(Math.round);
  return {
    type:
      TYPE_SELECTORS.find(([, selector]) => element.matches(selector))?.[0] ??
      PickedElementType.OTHER,
    selector: selectorOf(element),
    position: `${left},${top} ${w}x${h}`
  };
}
