/**
 * LinkedIn Sidebar Web Component
 * Custom element with Shadow DOM for isolated styling
 */

import type { ProfileData } from '../../types/profile';
import { sidebarTemplate, loadingTemplate, errorTemplate, profileTemplate } from './templates.js';
import sidebarCSS from './sidebar.css?inline';
import { copyProfileAsJSON, copyProfileAsSummary, showCopyToast } from '@utils/clipboard.js';
import { saveSetting, loadSetting } from '@utils/storage.js';

/**
 * LinkedIn Sidebar Custom Element
 */
export class LinkedInSidebar extends HTMLElement {
  private shadow: ShadowRoot;
  private isResizing = false;
  private currentData: ProfileData | null = null;
  private onRefreshCallback: (() => Promise<void>) | undefined;
  private onCloseCallback: (() => void) | undefined;

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: 'closed' });
    this.setupShadowDOM();
    this.setupEventListeners();
    this.restoreWidth();
  }

  /**
   * Initialize shadow DOM with styles and template
   */
  private setupShadowDOM(): void {
    // Create style element
    const style = document.createElement('style');
    style.textContent = sidebarCSS;

    // Create container
    const container = document.createElement('div');
    container.innerHTML = sidebarTemplate();

    // Append to shadow root
    this.shadow.appendChild(style);
    this.shadow.appendChild(container);
  }

  /**
   * Set up event listeners for sidebar interactions
   */
  private setupEventListeners(): void {
    // Refresh button
    const refreshBtn = this.shadow.getElementById('ls-refresh-btn');
    refreshBtn?.addEventListener('click', this.handleRefresh.bind(this));

    // Copy buttons
    const copyJsonBtn = this.shadow.getElementById('ls-copy-json-btn');
    copyJsonBtn?.addEventListener('click', this.handleCopyJSON.bind(this));

    const copySummaryBtn = this.shadow.getElementById('ls-copy-summary-btn');
    copySummaryBtn?.addEventListener('click', this.handleCopySummary.bind(this));

    // Close button
    const closeBtn = this.shadow.getElementById('ls-close-btn');
    closeBtn?.addEventListener('click', this.handleClose.bind(this));

    // Retry button (for error state)
    this.shadow.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      if (target.id === 'ls-retry-btn') {
        this.handleRefresh();
      }
    });

    // Resizer
    const resizer = this.shadow.getElementById('ls-sidebar-resizer');
    resizer?.addEventListener('mousedown', this.startResize.bind(this));

    // Keyboard events
    document.addEventListener('keydown', this.handleKeydown.bind(this));
  }

  /**
   * Handle keyboard shortcuts
   */
  private handleKeydown(event: KeyboardEvent): void {
    // ESC to close
    if (event.key === 'Escape' && this.isOpen()) {
      this.close();
      event.preventDefault();
    }
  }

  /**
   * Start resizing the sidebar
   */
  private startResize(event: MouseEvent): void {
    event.preventDefault();
    this.isResizing = true;

    const startX = event.clientX;
    const sidebar = this.shadow.querySelector('.ls-sidebar') as HTMLElement;
    const startWidth = parseInt(window.getComputedStyle(sidebar).width, 10);

    const onMouseMove = (e: MouseEvent): void => {
      if (!this.isResizing) return;

      const deltaX = startX - e.clientX;
      const newWidth = Math.max(280, Math.min(600, startWidth + deltaX));
      
      sidebar.style.width = `${newWidth}px`;
    };

    const onMouseUp = (): void => {
      this.isResizing = false;
      const finalWidth = parseInt(window.getComputedStyle(sidebar).width, 10);
      this.saveWidth(finalWidth);
      
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }

  /**
   * Save sidebar width to storage
   */
  private async saveWidth(width: number): Promise<void> {
    await saveSetting('sidebarWidth', width);
  }

  /**
   * Restore sidebar width from storage
   */
  private async restoreWidth(): Promise<void> {
    const width = await loadSetting('sidebarWidth', 360);
    const sidebar = this.shadow.querySelector('.ls-sidebar') as HTMLElement;
    if (sidebar) {
      sidebar.style.width = `${width}px`;
    }
  }

  /**
   * Handle refresh button click
   */
  private async handleRefresh(): Promise<void> {
    if (this.onRefreshCallback) {
      this.showLoading();
      try {
        await this.onRefreshCallback();
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error occurred';
        this.showError(message);
      }
    }
  }

  /**
   * Handle copy as JSON
   */
  private async handleCopyJSON(): Promise<void> {
    if (!this.currentData) return;

    const success = await copyProfileAsJSON(this.currentData);
    showCopyToast(success ? 'Profile JSON copied to clipboard!' : 'Failed to copy to clipboard');
  }

  /**
   * Handle copy as summary
   */
  private async handleCopySummary(): Promise<void> {
    if (!this.currentData) return;

    const success = await copyProfileAsSummary(this.currentData);
    showCopyToast(success ? 'Profile summary copied to clipboard!' : 'Failed to copy to clipboard');
  }

  /**
   * Handle close button click
   */
  private handleClose(): void {
    this.close();
    if (this.onCloseCallback) {
      this.onCloseCallback();
    }
  }

  /**
   * Open the sidebar
   */
  public open(): void {
    const sidebar = this.shadow.querySelector('.ls-sidebar') as HTMLElement;
    sidebar?.classList.add('ls-sidebar--open');
    
    // Focus trap
    this.trapFocus();
  }

  /**
   * Close the sidebar
   */
  public close(): void {
    const sidebar = this.shadow.querySelector('.ls-sidebar') as HTMLElement;
    sidebar?.classList.remove('ls-sidebar--open');
    
    // Release focus trap
    this.releaseFocus();
  }

  /**
   * Check if sidebar is open
   */
  public isOpen(): boolean {
    const sidebar = this.shadow.querySelector('.ls-sidebar') as HTMLElement;
    return sidebar?.classList.contains('ls-sidebar--open') ?? false;
  }

  /**
   * Toggle sidebar open/close
   */
  public toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  /**
   * Show loading state
   */
  public showLoading(): void {
    const content = this.shadow.getElementById('ls-sidebar-content');
    if (content) {
      content.innerHTML = loadingTemplate();
    }
  }

  /**
   * Show error state
   */
  public showError(message: string): void {
    const content = this.shadow.getElementById('ls-sidebar-content');
    if (content) {
      content.innerHTML = errorTemplate(message);
    }
  }

  /**
   * Show profile data
   */
  public showProfile(data: ProfileData): void {
    this.currentData = data;
    const content = this.shadow.getElementById('ls-sidebar-content');
    if (content) {
      content.innerHTML = profileTemplate(data);
    }
  }

  /**
   * Set refresh callback
   */
  public setRefreshCallback(callback: () => Promise<void>): void {
    this.onRefreshCallback = callback;
  }

  /**
   * Set close callback
   */
  public setCloseCallback(callback: () => void): void {
    this.onCloseCallback = callback;
  }

  /**
   * Simple focus trap implementation
   */
  private trapFocus(): void {
    const focusableElements = this.shadow.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleTabKey = (event: KeyboardEvent): void => {
      if (event.key !== 'Tab') return;

      if (event.shiftKey) {
        if (this.shadow.activeElement === firstElement) {
          lastElement.focus();
          event.preventDefault();
        }
      } else {
        if (this.shadow.activeElement === lastElement) {
          firstElement.focus();
          event.preventDefault();
        }
      }
    };

    this.shadow.addEventListener('keydown', handleTabKey as EventListener);
    firstElement.focus();
  }

  /**
   * Release focus trap
   */
  private releaseFocus(): void {
    // Remove all keydown listeners (simple approach)
    const sidebar = this.shadow.querySelector('.ls-sidebar');
    if (sidebar) {
      sidebar.removeEventListener('keydown', this.handleTabKey as EventListener);
    }
  }

  /**
   * Tab key handler for focus trap
   */
  private handleTabKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Tab') return;

    const focusableElements = this.shadow.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    if (event.shiftKey) {
      if (this.shadow.activeElement === firstElement) {
        lastElement.focus();
        event.preventDefault();
      }
    } else {
      if (this.shadow.activeElement === lastElement) {
        firstElement.focus();
        event.preventDefault();
      }
    }
  };

  /**
   * Clean up event listeners
   */
  public disconnect(): void {
    document.removeEventListener('keydown', this.handleKeydown);
    this.onRefreshCallback = undefined;
    this.onCloseCallback = undefined;
  }
}

/**
 * Register the custom element
 */
if (!customElements.get('ls-sidebar')) {
  customElements.define('ls-sidebar', LinkedInSidebar);
}

// Export for external use
export default LinkedInSidebar;