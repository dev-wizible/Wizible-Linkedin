/**
 * DOM utility functions for LinkedIn profile scraping
 * Provides robust selectors and element finding methods
 */

/**
 * Wait for an element to appear in the DOM
 */
export function waitForElement(
  selector: string,
  timeout = 5000,
  parent: Document | Element = document
): Promise<Element | null> {
  return new Promise((resolve) => {
    const element = parent.querySelector(selector);
    if (element) {
      resolve(element);
      return;
    }

    const observer = new MutationObserver(() => {
      const element = parent.querySelector(selector);
      if (element) {
        observer.disconnect();
        resolve(element);
      }
    });

    observer.observe(parent, {
      childList: true,
      subtree: true,
    });

    // Timeout fallback
    setTimeout(() => {
      observer.disconnect();
      resolve(null);
    }, timeout);
  });
}

/**
 * Wait for multiple elements to appear
 */
export async function waitForElements(
  selectors: string[],
  timeout = 5000,
  parent: Document | Element = document
): Promise<(Element | null)[]> {
  const promises = selectors.map((selector) => waitForElement(selector, timeout, parent));
  return Promise.all(promises);
}

/**
 * Get text content from element, with fallback selectors
 */
export function getTextContent(
  element: Element | null,
  fallbackSelectors: string[] = []
): string | null {
  if (!element) return null;

  // Try direct text content first
  const directText = element.textContent?.trim();
  if (directText) return directText;

  // Try fallback selectors
  for (const selector of fallbackSelectors) {
    const fallbackElement = element.querySelector(selector);
    const fallbackText = fallbackElement?.textContent?.trim();
    if (fallbackText) return fallbackText;
  }

  return null;
}

/**
 * Clean and normalize text content
 */
export function cleanText(text: string | null): string | null {
  if (!text) return null;
  
  return text
    .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
    .replace(/\n+/g, ' ') // Replace newlines with space
    .trim();
}

/**
 * Find element by text content (partial match)
 */
export function findElementByText(
  text: string,
  tagName = '*',
  parent: Document | Element = document
): Element | null {
  const xpath = `//${tagName}[contains(text(), "${text}")]`;
  const result = document.evaluate(xpath, parent, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null);
  return result.singleNodeValue as Element | null;
}

/**
 * Find elements by multiple possible selectors (first match wins)
 */
export function findBySelectors(
  selectors: string[],
  parent: Document | Element = document
): Element | null {
  for (const selector of selectors) {
    const element = parent.querySelector(selector);
    if (element) return element;
  }
  return null;
}

/**
 * Find all elements by multiple possible selectors
 */
export function findAllBySelectors(
  selectors: string[],
  parent: Document | Element = document
): Element[] {
  const elements: Element[] = [];
  
  for (const selector of selectors) {
    const found = Array.from(parent.querySelectorAll(selector));
    elements.push(...found);
  }
  
  // Remove duplicates
  return Array.from(new Set(elements));
}

/**
 * Check if element is visible in viewport
 */
export function isElementVisible(element: Element): boolean {
  const rect = element.getBoundingClientRect();
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= window.innerHeight &&
    rect.right <= window.innerWidth
  );
}

/**
 * Scroll element into view and wait for it to be visible
 */
export function scrollToElement(element: Element, behavior: ScrollBehavior = 'smooth'): Promise<void> {
  return new Promise((resolve) => {
    element.scrollIntoView({ behavior, block: 'center' });
    
    // Wait a bit for scroll to complete
    setTimeout(() => {
      resolve();
    }, behavior === 'smooth' ? 500 : 100);
  });
}

/**
 * Get computed style property
 */
export function getComputedStyleProperty(element: Element, property: string): string {
  return window.getComputedStyle(element).getPropertyValue(property);
}

/**
 * Create a debounced function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Throttle function execution
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}