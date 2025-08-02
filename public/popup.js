/**
 * Popup script for LinkedIn Profile Sidebar extension
 */

document.addEventListener('DOMContentLoaded', async () => {
  const statusElement = document.getElementById('status');

  try {
    // Get the active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab?.url) {
      updateStatus('No active tab found', 'inactive');
      return;
    }

    // Check if we're on a LinkedIn profile page
    const isLinkedInProfile =
      tab.url.includes('linkedin.com/in/') && tab.url.includes('www.linkedin.com');

    if (isLinkedInProfile) {
      updateStatus(
        "✅ You're on a LinkedIn profile page. Click the floating button or press Alt+Shift+L to extract profile data.",
        'active'
      );
    } else {
      updateStatus(
        '❌ Please navigate to a LinkedIn profile page to use this extension.',
        'inactive'
      );
    }
  } catch (error) {
    console.error('Popup error:', error);
    updateStatus('❌ Error checking page status. Please refresh and try again.', 'inactive');
  }
});

function updateStatus(message, type) {
  const statusElement = document.getElementById('status');
  if (statusElement) {
    statusElement.textContent = message;
    statusElement.className = `status ${type}`;
  }
}
