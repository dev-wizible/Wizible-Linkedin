/**
 * Clipboard utilities for copying profile data
 * Handles both modern Clipboard API and fallbacks
 */

/**
 * Copy text to clipboard using modern API with fallback
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    // Try modern Clipboard API first
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    
    // Fallback to document.execCommand (deprecated but widely supported)
    return fallbackCopyTextToClipboard(text);
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
}

/**
 * Fallback clipboard copy using execCommand
 */
function fallbackCopyTextToClipboard(text: string): boolean {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  
  // Make the textarea invisible but still selectable
  textArea.style.position = 'fixed';
  textArea.style.left = '-999999px';
  textArea.style.top = '-999999px';
  textArea.setAttribute('readonly', '');
  textArea.style.opacity = '0';
  
  document.body.appendChild(textArea);
  
  try {
    textArea.focus();
    textArea.select();
    textArea.setSelectionRange(0, 99999); // For mobile devices
    
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    
    return successful;
  } catch (error) {
    console.error('Fallback copy failed:', error);
    document.body.removeChild(textArea);
    return false;
  }
}

/**
 * Copy profile data as formatted JSON
 */
export async function copyProfileAsJSON(profileData: unknown): Promise<boolean> {
  const jsonText = JSON.stringify(profileData, null, 2);
  return copyToClipboard(jsonText);
}

/**
 * Copy profile data as formatted summary text
 */
export async function copyProfileAsSummary(profileData: any): Promise<boolean> {
  const summary = formatProfileSummary(profileData);
  return copyToClipboard(summary);
}

/**
 * Format profile data as readable summary
 */
function formatProfileSummary(profile: any): string {
  const lines: string[] = [];
  
  // Header
  if (profile.name) {
    lines.push(`Name: ${profile.name}`);
  }
  
  if (profile.headline) {
    lines.push(`Title: ${profile.headline}`);
  }
  
  if (profile.location) {
    lines.push(`Location: ${profile.location}`);
  }
  
  lines.push(''); // Empty line
  
  // About section
  if (profile.about) {
    lines.push('About:');
    lines.push(profile.about);
    lines.push('');
  }
  
  // Experience
  if (profile.experiences?.length > 0) {
    lines.push('Experience:');
    for (const exp of profile.experiences) {
      if (exp.title || exp.company) {
        const title = exp.title || 'Unknown Title';
        const company = exp.company || 'Unknown Company';
        const dates = formatDateRange(exp.startDate, exp.endDate);
        
        lines.push(`• ${title} at ${company}${dates ? ` (${dates})` : ''}`);
        
        if (exp.description) {
          lines.push(`  ${exp.description}`);
        }
      }
    }
    lines.push('');
  }
  
  // Education
  if (profile.education?.length > 0) {
    lines.push('Education:');
    for (const edu of profile.education) {
      if (edu.school) {
        const school = edu.school;
        const degree = edu.degree ? `, ${edu.degree}` : '';
        const field = edu.field ? ` in ${edu.field}` : '';
        const dates = formatDateRange(edu.startDate, edu.endDate);
        
        lines.push(`• ${school}${degree}${field}${dates ? ` (${dates})` : ''}`);
      }
    }
    lines.push('');
  }
  
  // Skills
  if (profile.skills?.length > 0) {
    lines.push('Skills:');
    lines.push(profile.skills.join(', '));
    lines.push('');
  }
  
  // Contact
  if (profile.contact) {
    lines.push('Contact:');
    if (profile.contact.email) {
      lines.push(`Email: ${profile.contact.email}`);
    }
    if (profile.contact.websites?.length > 0) {
      lines.push(`Websites: ${profile.contact.websites.join(', ')}`);
    }
    lines.push('');
  }
  
  // Footer
  lines.push(`Profile URL: ${profile.url || 'Unknown'}`);
  lines.push(`Extracted: ${profile.scrapedAt || 'Unknown'}`);
  
  return lines.join('\n');
}

/**
 * Format date range for display
 */
function formatDateRange(startDate?: string | null, endDate?: string | null): string {
  if (!startDate) return '';
  
  const start = startDate;
  const end = endDate || 'Present';
  
  return `${start} - ${end}`;
}

/**
 * Show a temporary toast notification
 */
export function showCopyToast(message: string, duration = 2000): void {
  // Check if toast already exists
  const existingToast = document.querySelector('#ls-copy-toast');
  if (existingToast) {
    existingToast.remove();
  }
  
  const toast = document.createElement('div');
  toast.id = 'ls-copy-toast';
  toast.textContent = message;
  
  // Style the toast
  Object.assign(toast.style, {
    position: 'fixed',
    top: '20px',
    right: '20px',
    backgroundColor: '#10b981',
    color: 'white',
    padding: '12px 20px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    zIndex: '999999',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    transform: 'translateY(-10px)',
    opacity: '0',
    transition: 'all 0.3s ease',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  });
  
  document.body.appendChild(toast);
  
  // Animate in
  requestAnimationFrame(() => {
    toast.style.transform = 'translateY(0)';
    toast.style.opacity = '1';
  });
  
  // Remove after duration
  setTimeout(() => {
    toast.style.transform = 'translateY(-10px)';
    toast.style.opacity = '0';
    
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }, duration);
}

/**
 * Check if clipboard API is available
 */
export function isClipboardAvailable(): boolean {
  return !!(navigator.clipboard || document.execCommand);
}