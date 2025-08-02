/**
 * HTML template strings for sidebar UI components
 * Clean, semantic templates with loading states
 */

import type { ProfileData, ExperienceEntry, EducationEntry } from '../../types/profile';

/**
 * Main sidebar template
 */
export function sidebarTemplate(): string {
  return `
    <div class="ls-sidebar" id="ls-sidebar">
      <div class="ls-sidebar__header">
        <div class="ls-sidebar__title">
          <h2>LinkedIn Profile</h2>
        </div>
        <div class="ls-sidebar__actions">
          <button class="ls-btn ls-btn--icon" id="ls-refresh-btn" title="Refresh data">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z"/>
              <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z"/>
            </svg>
          </button>
          <button class="ls-btn ls-btn--icon" id="ls-copy-json-btn" title="Copy as JSON">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1v-1z"/>
              <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h3zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3z"/>
            </svg>
          </button>
          <button class="ls-btn ls-btn--icon" id="ls-copy-summary-btn" title="Copy as summary">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M5.5 7a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1h-5zM5 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5z"/>
              <path d="M9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5L9.5 0zm0 1v2A1.5 1.5 0 0 0 11 4.5V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h5.5z"/>
            </svg>
          </button>
          <button class="ls-btn ls-btn--icon" id="ls-close-btn" title="Close sidebar">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z"/>
            </svg>
          </button>
        </div>
      </div>
      
      <div class="ls-sidebar__content" id="ls-sidebar-content">
        ${loadingTemplate()}
      </div>
      
      <div class="ls-sidebar__resizer" id="ls-sidebar-resizer"></div>
    </div>
  `;
}

/**
 * Loading skeleton template
 */
export function loadingTemplate(): string {
  return `
    <div class="ls-loading">
      <div class="ls-loading__section">
        <div class="ls-loading__skeleton ls-loading__skeleton--title"></div>
        <div class="ls-loading__skeleton ls-loading__skeleton--subtitle"></div>
        <div class="ls-loading__skeleton ls-loading__skeleton--text"></div>
      </div>
      
      <div class="ls-loading__section">
        <div class="ls-loading__skeleton ls-loading__skeleton--heading"></div>
        <div class="ls-loading__skeleton ls-loading__skeleton--text"></div>
        <div class="ls-loading__skeleton ls-loading__skeleton--text"></div>
      </div>
      
      <div class="ls-loading__section">
        <div class="ls-loading__skeleton ls-loading__skeleton--heading"></div>
        <div class="ls-loading__skeleton ls-loading__skeleton--text"></div>
        <div class="ls-loading__skeleton ls-loading__skeleton--text"></div>
      </div>
    </div>
  `;
}

/**
 * Error state template
 */
export function errorTemplate(message: string): string {
  return `
    <div class="ls-error">
      <div class="ls-error__icon">
        <svg width="24" height="24" viewBox="0 0 16 16" fill="currentColor">
          <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/>
        </svg>
      </div>
      <div class="ls-error__content">
        <h3>Unable to extract profile data</h3>
        <p>${message}</p>
        <button class="ls-btn ls-btn--primary" id="ls-retry-btn">Try Again</button>
      </div>
    </div>
  `;
}

/**
 * Profile content template
 */
export function profileTemplate(data: ProfileData): string {
  return `
    <div class="ls-profile">
      ${profileHeaderTemplate(data)}
      ${aboutSectionTemplate(data.about)}
      ${experienceSectionTemplate(data.experiences)}
      ${educationSectionTemplate(data.education)}
      ${skillsSectionTemplate(data.skills)}
      ${contactSectionTemplate(data.contact)}
      ${warningsTemplate(data.warnings)}
    </div>
  `;
}

/**
 * Profile header template
 */
function profileHeaderTemplate(data: ProfileData): string {
  return `
    <div class="ls-section ls-section--header">
      <div class="ls-profile-header">
        ${data.name ? `<h3 class="ls-profile-header__name">${escapeHtml(data.name)}</h3>` : ''}
        ${data.headline ? `<p class="ls-profile-header__headline">${escapeHtml(data.headline)}</p>` : ''}
        ${data.location ? `<p class="ls-profile-header__location">${escapeHtml(data.location)}</p>` : ''}
      </div>
    </div>
  `;
}

/**
 * About section template
 */
function aboutSectionTemplate(about: string | null): string {
  if (!about) return '';
  
  return `
    <div class="ls-section">
      <details class="ls-accordion" open>
        <summary class="ls-accordion__header">
          <h4>About</h4>
        </summary>
        <div class="ls-accordion__content">
          <div class="ls-about">
            <p>${escapeHtml(about)}</p>
          </div>
        </div>
      </details>
    </div>
  `;
}

/**
 * Experience section template
 */
function experienceSectionTemplate(experiences: ExperienceEntry[]): string {
  if (experiences.length === 0) return '';
  
  const experienceItems = experiences.map(exp => experienceItemTemplate(exp)).join('');
  
  return `
    <div class="ls-section">
      <details class="ls-accordion" open>
        <summary class="ls-accordion__header">
          <h4>Experience (${experiences.length})</h4>
        </summary>
        <div class="ls-accordion__content">
          <div class="ls-experience">
            ${experienceItems}
          </div>
        </div>
      </details>
    </div>
  `;
}

/**
 * Single experience item template
 */
function experienceItemTemplate(exp: ExperienceEntry): string {
  const dateRange = formatDateRange(exp.startDate, exp.endDate);
  
  return `
    <div class="ls-experience-item">
      ${exp.title ? `<h5 class="ls-experience-item__title">${escapeHtml(exp.title)}</h5>` : ''}
      ${exp.company ? `<p class="ls-experience-item__company">${escapeHtml(exp.company)}</p>` : ''}
      <div class="ls-experience-item__meta">
        ${dateRange ? `<span class="ls-experience-item__dates">${dateRange}</span>` : ''}
        ${exp.location ? `<span class="ls-experience-item__location">${escapeHtml(exp.location)}</span>` : ''}
      </div>
      ${exp.description ? `<p class="ls-experience-item__description">${escapeHtml(exp.description)}</p>` : ''}
    </div>
  `;
}

/**
 * Education section template
 */
function educationSectionTemplate(education: EducationEntry[]): string {
  if (education.length === 0) return '';
  
  const educationItems = education.map(edu => educationItemTemplate(edu)).join('');
  
  return `
    <div class="ls-section">
      <details class="ls-accordion" open>
        <summary class="ls-accordion__header">
          <h4>Education (${education.length})</h4>
        </summary>
        <div class="ls-accordion__content">
          <div class="ls-education">
            ${educationItems}
          </div>
        </div>
      </details>
    </div>
  `;
}

/**
 * Single education item template
 */
function educationItemTemplate(edu: EducationEntry): string {
  const dateRange = formatDateRange(edu.startDate, edu.endDate);
  
  return `
    <div class="ls-education-item">
      ${edu.school ? `<h5 class="ls-education-item__school">${escapeHtml(edu.school)}</h5>` : ''}
      ${edu.degree ? `<p class="ls-education-item__degree">${escapeHtml(edu.degree)}</p>` : ''}
      ${edu.field ? `<p class="ls-education-item__field">${escapeHtml(edu.field)}</p>` : ''}
      ${dateRange ? `<p class="ls-education-item__dates">${dateRange}</p>` : ''}
    </div>
  `;
}

/**
 * Skills section template
 */
function skillsSectionTemplate(skills: string[]): string {
  if (skills.length === 0) return '';
  
  const skillTags = skills.map(skill => `<span class="ls-skill-tag">${escapeHtml(skill)}</span>`).join('');
  
  return `
    <div class="ls-section">
      <details class="ls-accordion" open>
        <summary class="ls-accordion__header">
          <h4>Skills (${skills.length})</h4>
        </summary>
        <div class="ls-accordion__content">
          <div class="ls-skills">
            ${skillTags}
          </div>
        </div>
      </details>
    </div>
  `;
}

/**
 * Contact section template
 */
function contactSectionTemplate(contact: any): string {
  if (!contact || (!contact.email && !contact.websites?.length)) return '';
  
  return `
    <div class="ls-section">
      <details class="ls-accordion">
        <summary class="ls-accordion__header">
          <h4>Contact</h4>
        </summary>
        <div class="ls-accordion__content">
          <div class="ls-contact">
            ${contact.email ? `
              <div class="ls-contact-item">
                <span class="ls-contact-item__label">Email:</span>
                <a href="mailto:${contact.email}" class="ls-contact-item__value">${escapeHtml(contact.email)}</a>
              </div>
            ` : ''}
            ${contact.websites?.length ? `
              <div class="ls-contact-item">
                <span class="ls-contact-item__label">Websites:</span>
                <div class="ls-contact-item__websites">
                  ${contact.websites.map((website: string) => 
                    `<a href="${escapeHtml(website)}" target="_blank" rel="noopener noreferrer" class="ls-contact-item__website">${escapeHtml(website)}</a>`
                  ).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      </details>
    </div>
  `;
}

/**
 * Warnings template
 */
function warningsTemplate(warnings?: string[]): string {
  if (!warnings?.length) return '';
  
  const warningItems = warnings.map(warning => `<li>${escapeHtml(warning)}</li>`).join('');
  
  return `
    <div class="ls-section">
      <details class="ls-accordion">
        <summary class="ls-accordion__header">
          <h4>Warnings (${warnings.length})</h4>
        </summary>
        <div class="ls-accordion__content">
          <div class="ls-warnings">
            <ul class="ls-warnings__list">
              ${warningItems}
            </ul>
          </div>
        </div>
      </details>
    </div>
  `;
}

/**
 * FAB (Floating Action Button) template
 */
export function fabTemplate(): string {
  return `
    <button class="ls-fab" id="ls-fab" title="Toggle LinkedIn Profile Sidebar (Alt+Shift+L)">
      <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor">
        <path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854V1.146zm4.943 12.248V6.169H2.542v7.225h2.401zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248-.822 0-1.359.54-1.359 1.248 0 .694.521 1.248 1.327 1.248h.016zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016a5.54 5.54 0 0 1 .016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225h2.4z"/>
      </svg>
    </button>
  `;
}

/**
 * Utility functions
 */

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Format date range for display
 */
function formatDateRange(startDate?: string | null, endDate?: string | null): string {
  if (!startDate) return '';
  
  const start = startDate;
  const end = endDate || 'Present';
  
  if (start === end) return start;
  return `${start} - ${end}`;
}