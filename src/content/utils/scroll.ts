/**
 * Scroll utilities for triggering LinkedIn's lazy loading
 * LinkedIn loads content dynamically as user scrolls
 */

import { waitForElement, debounce } from './dom.js';

/**
 * Auto-scroll to trigger LinkedIn's lazy loading for a section
 */
export async function autoScrollSection(
  sectionSelector: string,
  maxScrolls = 5,
  scrollDelay = 1000
): Promise<boolean> {
  const section = document.querySelector(sectionSelector);
  if (!section) return false;

  let scrollCount = 0;
  let lastHeight = section.scrollHeight;

  while (scrollCount < maxScrolls) {
    // Scroll to the bottom of the section
    section.scrollTop = section.scrollHeight;
    
    // Wait for potential new content to load
    await new Promise(resolve => setTimeout(resolve, scrollDelay));
    
    const newHeight = section.scrollHeight;
    
    // If no new content loaded, we're done
    if (newHeight === lastHeight) {
      break;
    }
    
    lastHeight = newHeight;
    scrollCount++;
  }

  return scrollCount > 0;
}

/**
 * Scroll through the main page to load sections
 */
export async function scrollToLoadSections(
  targetSelectors: string[],
  maxScrollAttempts = 10
): Promise<void> {
  const foundElements = new Set<string>();
  let scrollAttempts = 0;
  
  while (foundElements.size < targetSelectors.length && scrollAttempts < maxScrollAttempts) {
    // Check which elements are now available
    for (const selector of targetSelectors) {
      if (!foundElements.has(selector) && document.querySelector(selector)) {
        foundElements.add(selector);
      }
    }
    
    // If we found all target elements, we're done
    if (foundElements.size === targetSelectors.length) {
      break;
    }
    
    // Scroll down to trigger more content loading
    const scrollHeight = document.documentElement.scrollHeight;
    const currentScroll = window.pageYOffset + window.innerHeight;
    
    if (currentScroll >= scrollHeight - 100) {
      // We've reached the bottom, no more content to load
      break;
    }
    
    // Scroll down by viewport height
    window.scrollBy(0, window.innerHeight * 0.8);
    
    // Wait for content to load
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    scrollAttempts++;
  }
  
  // Scroll back to top for better UX
  window.scrollTo({ top: 0, behavior: 'smooth' });
  await new Promise(resolve => setTimeout(resolve, 500));
}

/**
 * Wait for a section to expand (click "Show more" buttons)
 */
export async function expandSection(sectionSelector: string): Promise<boolean> {
  const section = document.querySelector(sectionSelector);
  if (!section) return false;

  // Look for common "Show more" button selectors
  const showMoreSelectors = [
    'button[aria-expanded="false"]',
    'button[data-control-name*="show_more"]',
    'button:contains("Show more")',
    'button:contains("See more")',
    '.pv-profile-section__see-more-inline',
    '.pv-entity__show-more',
    '.show-more-less-html__button',
  ];

  for (const selector of showMoreSelectors) {
    const button = section.querySelector(selector) as HTMLButtonElement;
    if (button && button.offsetParent !== null) { // Check if visible
      button.click();
      
      // Wait for expansion animation/content load
      await new Promise(resolve => setTimeout(resolve, 800));
      return true;
    }
  }

  return false;
}

/**
 * Expand all expandable sections in the profile
 */
export async function expandAllSections(): Promise<void> {
  const mainSelectors = [
    '[data-section="summary"]', // About section
    '[data-section="experience"]', // Experience section
    '[data-section="education"]', // Education section
    '[data-section="skills"]', // Skills section
    '.pv-profile-section', // Generic profile sections
  ];

  for (const selector of mainSelectors) {
    await expandSection(selector);
  }
}

/**
 * Smooth scroll to element with callback when complete
 */
export function smoothScrollTo(
  element: Element,
  callback?: () => void,
  behavior: ScrollBehavior = 'smooth'
): void {
  element.scrollIntoView({ behavior, block: 'center' });
  
  if (callback) {
    // Estimate scroll duration and call callback
    const scrollDuration = behavior === 'smooth' ? 800 : 100;
    setTimeout(callback, scrollDuration);
  }
}

/**
 * Create a scroll observer that triggers when element comes into view
 */
export function createScrollObserver(
  callback: (entries: IntersectionObserverEntry[]) => void,
  options: IntersectionObserverInit = {}
): IntersectionObserver {
  const defaultOptions: IntersectionObserverInit = {
    root: null,
    rootMargin: '50px',
    threshold: 0.1,
    ...options,
  };

  return new IntersectionObserver(callback, defaultOptions);
}

/**
 * Debounced scroll handler factory
 */
export function createDebouncedScrollHandler(
  handler: () => void,
  delay = 250
): () => void {
  return debounce(handler, delay);
}

/**
 * Check if page has finished loading (no more lazy content)
 */
export async function waitForPageStability(
  timeout = 10000,
  stabilityDuration = 2000
): Promise<boolean> {
  let lastContentLength = document.body.innerHTML.length;
  let stableTime = 0;
  const checkInterval = 500;
  let totalTime = 0;

  return new Promise(resolve => {
    const checkStability = (): void => {
      const currentContentLength = document.body.innerHTML.length;
      
      if (currentContentLength === lastContentLength) {
        stableTime += checkInterval;
      } else {
        stableTime = 0;
        lastContentLength = currentContentLength;
      }
      
      totalTime += checkInterval;
      
      if (stableTime >= stabilityDuration) {
        resolve(true);
      } else if (totalTime >= timeout) {
        resolve(false);
      } else {
        setTimeout(checkStability, checkInterval);
      }
    };
    
    checkStability();
  });
}