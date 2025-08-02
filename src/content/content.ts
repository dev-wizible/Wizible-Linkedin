/**
 * LinkedIn Profile Sidebar Extension - Content Script
 * Main entry point for the extension on LinkedIn profile pages
 */

import type { ProfileData } from '../types/profile';
import { extractProfile } from './scraper.js';
import { LinkedInSidebar } from './ui/sidebar.js';
import { fabTemplate } from './ui/templates.js';
import { saveProfileCache, loadProfileCache, isProfileCached } from '@utils/storage.js';
import { debounce } from '@utils/dom.js';

// Global state
let sidebar: LinkedInSidebar | null = null;
let fabButton: HTMLElement | null = null;
let isExtensionActive = false;
let currentProfileData: ProfileData | null = null;

/**
 * Initialize the extension
 */
async function init(): Promise<void> {
  // Check if we're on a LinkedIn profile page
  if (!isLinkedInProfilePage()) {
    console.log('Not a LinkedIn profile page, skipping extension initialization');
    return;
  }

  console.log('Initializing LinkedIn Profile Sidebar extension');

  try {
    // Wait for page to be ready
    await waitForPageReady();

    // Create and inject UI components
    await injectUI();

    // Set up observers
    setupObservers();

    // Set up message listeners
    setupMessageListeners();

    // Load cached data if available
    await loadCachedData();

    isExtensionActive = true;
    console.log('LinkedIn Profile Sidebar extension initialized successfully');
  } catch (error) {
    console.error('Failed to initialize LinkedIn Profile Sidebar extension:', error);
  }
}

/**
 * Check if current page is a LinkedIn profile page
 */
function isLinkedInProfilePage(): boolean {
  return (
    window.location.pathname.startsWith('/in/') && window.location.hostname === 'www.linkedin.com'
  );
}

/**
 * Wait for page to be ready for interaction
 */
function waitForPageReady(): Promise<void> {
  return new Promise(resolve => {
    if (document.readyState === 'complete') {
      resolve();
      return;
    }

    const checkReady = (): void => {
      if (document.readyState === 'complete') {
        document.removeEventListener('readystatechange', checkReady);
        resolve();
      }
    };

    document.addEventListener('readystatechange', checkReady);

    // Fallback timeout
    setTimeout(resolve, 3000);
  });
}

/**
 * Inject UI components into the page
 */
async function injectUI(): Promise<void> {
  // Create FAB button
  createFAB();

  // Create sidebar component
  createSidebar();

  // Set up interaction handlers
  setupUIHandlers();
}

/**
 * Create and inject the FAB (Floating Action Button)
 */
function createFAB(): void {
  // Remove existing FAB if present
  const existingFab = document.getElementById('ls-fab');
  if (existingFab) {
    existingFab.remove();
  }

  // Create FAB container
  const fabContainer = document.createElement('div');
  fabContainer.innerHTML = fabTemplate();
  fabButton = fabContainer.firstElementChild as HTMLElement;

  // Inject into page
  document.documentElement.appendChild(fabButton);
}

/**
 * Create and inject the sidebar component
 */
function createSidebar(): void {
  // Remove existing sidebar if present
  const existingSidebar = document.querySelector('ls-sidebar');
  if (existingSidebar) {
    existingSidebar.remove();
  }

  // Create sidebar component
  sidebar = new LinkedInSidebar();

  // Set up callbacks
  sidebar.setRefreshCallback(handleRefreshProfile);
  sidebar.setCloseCallback(handleSidebarClose);

  // Inject into page
  document.documentElement.appendChild(sidebar);
}

/**
 * Set up UI interaction handlers
 */
function setupUIHandlers(): void {
  // FAB click handler
  if (fabButton) {
    fabButton.addEventListener('click', handleFABClick);
  }

  // Keyboard shortcut handler
  document.addEventListener('keydown', handleKeyboardShortcut);

  // Click outside to close
  document.addEventListener('click', handleOutsideClick);
}

/**
 * Handle FAB button click
 */
async function handleFABClick(): Promise<void> {
  if (!sidebar) return;

  console.log('FAB clicked, toggling sidebar');

  if (sidebar.isOpen()) {
    sidebar.close();
  } else {
    sidebar.open();

    // Load profile data if not already loaded
    if (!currentProfileData) {
      console.log('No cached data, extracting fresh profile data');
      await loadProfileData();
    } else {
      console.log('Using cached profile data');
      sidebar.showProfile(currentProfileData);
    }
  }
}

/**
 * Handle keyboard shortcut (Alt+Shift+L)
 */
function handleKeyboardShortcut(event: KeyboardEvent): void {
  if (event.altKey && event.shiftKey && event.key === 'L') {
    event.preventDefault();
    handleFABClick().catch(console.error);
  }
}

/**
 * Handle click outside sidebar to close
 */
function handleOutsideClick(event: Event): void {
  if (!sidebar?.isOpen()) return;

  const target = event.target as HTMLElement;

  // Don't close if clicking on sidebar or FAB
  if (target.closest('ls-sidebar') || target.closest('#ls-fab')) {
    return;
  }

  sidebar.close();
}

/**
 * Handle sidebar close
 */
function handleSidebarClose(): void {
  // Additional cleanup if needed
}

/**
 * Handle profile refresh
 */
async function handleRefreshProfile(): Promise<void> {
  console.log('Refreshing profile data');
  await loadProfileData(true);
}

/**
 * Load profile data (with caching)
 */
async function loadProfileData(forceRefresh = false): Promise<void> {
  if (!sidebar) return;

  const currentUrl = window.location.href;
  console.log('Loading profile data for URL:', currentUrl);

  try {
    // Check cache first (unless forcing refresh)
    if (!forceRefresh) {
      const cachedData = await loadProfileCache(currentUrl);
      if (cachedData) {
        console.log('Loading profile data from cache');
        currentProfileData = cachedData;
        sidebar.showProfile(cachedData);
        return;
      }
    }

    // Show loading state
    sidebar.showLoading();
    console.log('Starting fresh profile extraction...');

    // Extract fresh profile data
    const profileData = await extractProfile({
      timeout: 10000,
      autoScroll: true,
      debug: true, // Enable debug mode
    });

    console.log('Extraction completed, data:', profileData);

    // Cache the extracted data
    await saveProfileCache(currentUrl, profileData);

    // Update UI
    currentProfileData = profileData;
    sidebar.showProfile(profileData);

    console.log('Profile data loaded successfully:', profileData);
  } catch (error) {
    console.error('Failed to load profile data:', error);
    const message = error instanceof Error ? error.message : 'Failed to extract profile data';
    sidebar.showError(message);
  }
}

/**
 * Load cached data on initialization
 */
async function loadCachedData(): Promise<void> {
  const currentUrl = window.location.href;
  const cached = await loadProfileCache(currentUrl);

  if (cached) {
    currentProfileData = cached;
    console.log('Cached profile data available');
  }
}

/**
 * Set up DOM observers for page changes
 */
function setupObservers(): void {
  // URL change observer (for SPA navigation)
  setupURLObserver();

  // Profile content change observer
  setupContentObserver();
}

/**
 * Set up URL change observer for SPA navigation
 */
function setupURLObserver(): void {
  let currentUrl = window.location.href;

  const checkURLChange = (): void => {
    const newUrl = window.location.href;
    if (newUrl !== currentUrl) {
      currentUrl = newUrl;
      handleURLChange(newUrl);
    }
  };

  // Use multiple methods to detect URL changes
  window.addEventListener('popstate', checkURLChange);

  // Override pushState and replaceState
  const originalPushState = history.pushState;
  const originalReplaceState = history.replaceState;

  history.pushState = function (...args) {
    originalPushState.apply(this, args);
    setTimeout(checkURLChange, 100);
  };

  history.replaceState = function (...args) {
    originalReplaceState.apply(this, args);
    setTimeout(checkURLChange, 100);
  };

  // Periodic check as fallback
  setInterval(checkURLChange, 1000);
}

/**
 * Handle URL change (navigation within LinkedIn)
 */
function handleURLChange(newUrl: string): void {
  console.log('URL changed:', newUrl);

  // Check if still on a profile page
  if (!isLinkedInProfilePage()) {
    // Hide extension UI if not on profile page
    if (sidebar?.isOpen()) {
      sidebar.close();
    }
    if (fabButton) {
      fabButton.style.display = 'none';
    }
    return;
  }

  // Show extension UI if back on profile page
  if (fabButton) {
    fabButton.style.display = 'block';
  }

  // Clear current data since we're on a new profile
  currentProfileData = null;

  // Close sidebar if open (user can reopen for new profile)
  if (sidebar?.isOpen()) {
    sidebar.close();
  }

  // Load cached data for new profile
  loadCachedData().catch(console.error);
}

/**
 * Set up content change observer
 */
function setupContentObserver(): void {
  const debouncedHandler = debounce(() => {
    // Clear current data when profile content changes
    if (currentProfileData && sidebar?.isOpen()) {
      console.log('Profile content changed, data may be stale');
    }
  }, 2000);

  const observer = new MutationObserver(debouncedHandler);

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: false,
  });
}

/**
 * Set up message listeners for background script communication
 */
function setupMessageListeners(): void {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('Content script received message:', message);

    switch (message.action) {
      case 'toggle-sidebar':
        handleFABClick().catch(console.error);
        sendResponse({ success: true });
        break;

      case 'get-profile-data':
        sendResponse({
          success: true,
          data: currentProfileData,
          isOpen: sidebar?.isOpen() ?? false,
        });
        break;

      case 'refresh-profile':
        handleRefreshProfile()
          .then(() => {
            sendResponse({ success: true });
          })
          .catch(error => {
            sendResponse({ success: false, error: error.message });
          });
        return true; // Keep message channel open

      case 'ping':
        sendResponse({ success: true, status: 'active' });
        break;

      default:
        sendResponse({ success: false, error: 'Unknown action' });
    }

    return false; // Don't keep message channel open by default
  });
}

/**
 * Clean up extension resources
 */
function cleanup(): void {
  console.log('Cleaning up LinkedIn Profile Sidebar extension');

  // Disconnect sidebar
  if (sidebar) {
    sidebar.disconnect();
    sidebar.remove();
    sidebar = null;
  }

  // Remove FAB
  if (fabButton) {
    fabButton.remove();
    fabButton = null;
  }

  // Clear data
  currentProfileData = null;
  isExtensionActive = false;

  // Remove event listeners
  document.removeEventListener('keydown', handleKeyboardShortcut);
  document.removeEventListener('click', handleOutsideClick);
}

/**
 * Handle page unload
 */
function handlePageUnload(): void {
  cleanup();
}

/**
 * Handle extension errors
 */
function handleError(error: Error, context: string): void {
  console.error(`LinkedIn Profile Sidebar error in ${context}:`, error);

  // Show error in sidebar if available
  if (sidebar) {
    sidebar.showError(`Error in ${context}: ${error.message}`);
  }

  // Report to background script for potential analytics
  chrome.runtime
    .sendMessage({
      action: 'error',
      context,
      error: error.message,
      url: window.location.href,
    })
    .catch(() => {
      // Ignore if background script is not available
    });
}

/**
 * Retry initialization with exponential backoff
 */
async function retryInit(attempts = 0, maxAttempts = 3): Promise<void> {
  try {
    await init();
  } catch (error) {
    if (attempts < maxAttempts) {
      const delay = Math.pow(2, attempts) * 1000; // Exponential backoff
      console.log(
        `Initialization failed, retrying in ${delay}ms (attempt ${attempts + 1}/${maxAttempts})`
      );

      setTimeout(() => {
        retryInit(attempts + 1, maxAttempts).catch(finalError => {
          handleError(finalError as Error, 'initialization');
        });
      }, delay);
    } else {
      handleError(error as Error, 'initialization');
    }
  }
}

/**
 * Check if extension should be active on current page
 */
function shouldActivate(): boolean {
  // Only activate on LinkedIn profile pages
  if (!isLinkedInProfilePage()) {
    return false;
  }

  // Don't activate on edit pages or other special pages
  if (
    window.location.pathname.includes('/edit/') ||
    window.location.pathname.includes('/add/') ||
    window.location.search.includes('edit=')
  ) {
    return false;
  }

  return true;
}

// Event listeners for page lifecycle
document.addEventListener('DOMContentLoaded', () => {
  if (shouldActivate()) {
    retryInit().catch(error => {
      handleError(error as Error, 'DOMContentLoaded');
    });
  }
});

window.addEventListener('beforeunload', handlePageUnload);

// Handle errors globally
window.addEventListener('error', event => {
  if (isExtensionActive) {
    handleError(event.error, 'global');
  }
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', event => {
  if (isExtensionActive) {
    handleError(new Error(event.reason), 'unhandledrejection');
  }
});

// Initialize immediately if page is already loaded and we should activate
if (document.readyState === 'complete' && shouldActivate()) {
  retryInit().catch(error => {
    handleError(error as Error, 'immediate');
  });
}

// Export for debugging (development only)
if (process.env.NODE_ENV === 'development') {
  (window as any).LinkedInSidebarDebug = {
    sidebar,
    currentProfileData,
    isExtensionActive,
    extractProfile,
    handleRefreshProfile,
    cleanup,
  };
}
