/**
 * Background service worker for LinkedIn Profile Sidebar extension
 * Minimal implementation - handles keyboard shortcuts and future features
 */

// Extension installation/update handler
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('LinkedIn Profile Sidebar extension installed');
  } else if (details.reason === 'update') {
    console.log('LinkedIn Profile Sidebar extension updated');
  }
});

// Handle keyboard shortcut commands
chrome.commands.onCommand.addListener((command, tab) => {
  if (command === 'toggle-sidebar' && tab?.id) {
    // Send message to content script to toggle sidebar
    chrome.tabs.sendMessage(tab.id, { action: 'toggle-sidebar' }).catch((error) => {
      console.warn('Failed to send toggle command to tab:', error);
    });
  }
});

// Handle messages from content scripts (for future features)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Background received message:', message);
  
  // Future: Handle analytics, external API calls, etc.
  switch (message.action) {
    case 'ping':
      sendResponse({ status: 'pong' });
      break;
    default:
      sendResponse({ error: 'Unknown action' });
  }
  
  return true; // Keep message channel open for async response
});

// Clean up old cache entries periodically (future feature)
const CACHE_CLEANUP_ALARM = 'cache-cleanup';

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === CACHE_CLEANUP_ALARM) {
    cleanupOldCache().catch(console.error);
  }
});

// Set up periodic cache cleanup (every 24 hours)
chrome.alarms.create(CACHE_CLEANUP_ALARM, {
  delayInMinutes: 60 * 24, // 24 hours
  periodInMinutes: 60 * 24,
});

/**
 * Remove expired cache entries from storage
 */
async function cleanupOldCache(): Promise<void> {
  try {
    const storage = await chrome.storage.local.get();
    const now = Date.now();
    const keysToRemove: string[] = [];

    for (const [key, value] of Object.entries(storage)) {
      if (key.startsWith('profile_cache_')) {
        const cacheEntry = value as { timestamp: number; ttl: number };
        if (now > cacheEntry.timestamp + cacheEntry.ttl) {
          keysToRemove.push(key);
        }
      }
    }

    if (keysToRemove.length > 0) {
      await chrome.storage.local.remove(keysToRemove);
      console.log(`Cleaned up ${keysToRemove.length} expired cache entries`);
    }
  } catch (error) {
    console.error('Cache cleanup failed:', error);
  }
}

// Export for potential future use
export {};