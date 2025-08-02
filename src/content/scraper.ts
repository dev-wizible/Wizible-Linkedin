/**
 * LinkedIn profile data scraper
 * Robust DOM extraction with fallbacks for different layouts
 */

import type {
  ProfileData,
  ExperienceEntry,
  EducationEntry,
  ContactInfo,
  ScraperOptions,
} from '../types/profile';
import {
  waitForElement,
  getTextContent,
  cleanText,
  findBySelectors,
  findAllBySelectors,
} from '@utils/dom.js';
import {
  scrollToLoadSections,
  expandAllSections,
  autoScrollSection,
  waitForPageStability,
} from '@utils/scroll.js';

/**
 * Main profile extraction function
 */
export async function extractProfile(options: ScraperOptions = {}): Promise<ProfileData> {
  const { timeout = 10000, autoScroll = true, debug = false } = options;

  const warnings: string[] = [];
  const url = window.location.href;

  if (debug) console.log('Starting profile extraction for:', url);

  // Debug: Inspect page structure
  if (debug) {
    inspectPageStructure();
  }

  try {
    // Wait for initial page load
    if (autoScroll) {
      await preparePageForScraping();
    }

    // Extract each section
    const [name, headline, location, about] = await Promise.all([
      extractName(),
      extractHeadline(),
      extractLocation(),
      extractAbout(),
    ]);

    if (debug) {
      console.log('Basic info extracted:', { name, headline, location, about });
    }

    // Extract sections that might require scrolling
    const [experiences, education, skills, contact] = await Promise.all([
      extractExperiences(),
      extractEducation(),
      extractSkills(),
      extractContact(),
    ]);

    if (debug) {
      console.log('Sections extracted:', {
        experiences: experiences.length,
        education: education.length,
        skills: skills.length,
        contact: contact ? 'found' : 'not found',
      });
    }

    const profileData: ProfileData = {
      name,
      headline,
      location,
      about,
      experiences,
      education,
      skills,
      contact,
      scrapedAt: new Date().toISOString(),
      url,
      warnings: warnings.length > 0 ? warnings : undefined,
    };

    if (debug) console.log('Extracted profile data:', profileData);

    return profileData;
  } catch (error) {
    console.error('Profile extraction failed:', error);
    warnings.push(`Extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`);

    // Return partial data even on error
    return {
      name: null,
      headline: null,
      location: null,
      about: null,
      experiences: [],
      education: [],
      skills: [],
      scrapedAt: new Date().toISOString(),
      url,
      warnings,
    };
  }
}

/**
 * Inspect page structure for debugging
 */
function inspectPageStructure(): void {
  console.log('=== PAGE STRUCTURE INSPECTION ===');

  // Check for main content areas
  const mainContent = document.querySelector('main');
  console.log('Main content found:', !!mainContent);

  // Check for profile sections
  const sections = document.querySelectorAll('[data-section]');
  console.log(
    'Profile sections found:',
    Array.from(sections).map(s => s.getAttribute('data-section'))
  );

  // Check for common LinkedIn classes
  const pvElements = document.querySelectorAll('[class*="pv-"]');
  console.log('PV elements found:', pvElements.length);

  // Check for text elements
  const h1Elements = document.querySelectorAll('h1');
  console.log('H1 elements found:', h1Elements.length);
  h1Elements.forEach((h1, i) => {
    console.log(`H1 ${i}:`, h1.textContent?.trim().substring(0, 50));
  });

  const textBodyElements = document.querySelectorAll('[class*="text-body"]');
  console.log('Text body elements found:', textBodyElements.length);

  // Check for top card
  const topCard = document.querySelector('.pv-top-card');
  console.log('Top card found:', !!topCard);

  console.log('=== END PAGE STRUCTURE INSPECTION ===');
}

/**
 * Prepare page for scraping by expanding sections and scrolling
 */
async function preparePageForScraping(): Promise<void> {
  // Scroll to load lazy content
  const sectionSelectors = [
    '[data-section="experience"]',
    '[data-section="education"]',
    '[data-section="skills"]',
    '.pv-profile-section',
  ];

  await scrollToLoadSections(sectionSelectors);

  // Expand collapsible sections
  await expandAllSections();

  // Wait for page to stabilize
  await waitForPageStability(5000, 1000);
}

/**
 * Extract profile name
 */
async function extractName(): Promise<string | null> {
  const selectors = [
    'h1.text-heading-xlarge',
    'h1[data-generated-suggestion-target]',
    '.pv-text-details__left-panel h1',
    '.ph5 h1',
    'h1.top-card-layout__title',
    'h1.profile-photo-edit__preview-title',
    // New selectors for current LinkedIn
    'h1.text-heading-xlarge',
    '.text-heading-xlarge',
    'h1[data-section="top-card"]',
    '.pv-top-card--non-self h1',
    '.pv-top-card__text-container h1',
    // Fallback to any h1 in the main content
    'main h1',
    '.scaffold-finite-scroll h1',
  ];

  const element = findBySelectors(selectors);
  const result = cleanText(getTextContent(element));

  console.log('Name extraction:', {
    elementFound: !!element,
    result,
    selectors,
    elementHTML: element ? element.outerHTML.substring(0, 200) : 'null',
  });

  return result;
}

/**
 * Extract professional headline
 */
async function extractHeadline(): Promise<string | null> {
  const selectors = [
    '.text-body-medium.break-words',
    '.pv-text-details__left-panel .text-body-medium',
    '.top-card-layout__headline',
    '.pv-top-card__headline',
    '.ph5 .text-body-medium',
    // New selectors for current LinkedIn
    '.text-body-medium',
    '.pv-top-card__text-container .text-body-medium',
    '.pv-top-card--non-self .text-body-medium',
    '.pv-top-card__headline',
    '.pv-top-card__text-container .pv-text-details__left-panel .text-body-medium',
    // Fallback to any text-body-medium
    '.text-body-medium',
  ];

  const element = findBySelectors(selectors);
  const result = cleanText(getTextContent(element));

  console.log('Headline extraction:', {
    elementFound: !!element,
    result,
    selectors,
    elementHTML: element ? element.outerHTML.substring(0, 200) : 'null',
  });

  return result;
}

/**
 * Extract location
 */
async function extractLocation(): Promise<string | null> {
  const selectors = [
    '.text-body-small.inline.t-black--light.break-words',
    '.pv-text-details__left-panel .text-body-small',
    '.top-card-layout__first-subline',
    '.pv-top-card__location',
    '.ph5 .text-body-small',
    // New selectors for current LinkedIn
    '.text-body-small.inline.t-black--light',
    '.pv-top-card__text-container .text-body-small',
    '.pv-top-card--non-self .text-body-small',
    '.pv-top-card__location',
    '.pv-top-card__text-container .pv-text-details__left-panel .text-body-small',
    // Fallback to any location-like text
    '.text-body-small:contains("Area")',
    '.text-body-small:contains("City")',
  ];

  const element = findBySelectors(selectors);
  const result = cleanText(getTextContent(element));

  console.log('Location extraction:', {
    elementFound: !!element,
    result,
    selectors,
    elementHTML: element ? element.outerHTML.substring(0, 200) : 'null',
  });

  return result;
}

/**
 * Extract about section
 */
async function extractAbout(): Promise<string | null> {
  const selectors = [
    '[data-section="summary"] .pv-shared-text-with-see-more',
    '[data-section="summary"] .pv-about__summary-text',
    '.pv-about-section .pv-about__summary-text',
    '.summary-section .pv-about__summary-text',
    // New selectors for current LinkedIn
    '[data-section="summary"] .pv-shared-text-with-see-more',
    '[data-section="summary"] .pv-about__summary-text',
    '.pv-about-section .pv-about__summary-text',
    '.summary-section .pv-about__summary-text',
    // Fallback selectors
    '.pv-about__summary-text',
    '.pv-shared-text-with-see-more',
    '.pv-about-section p',
    '.summary-section p',
  ];

  let element = findBySelectors(selectors);

  // Try to expand "See more" if present
  if (element) {
    const seeMoreButton = element.querySelector(
      'button[aria-expanded="false"]'
    ) as HTMLButtonElement;
    if (seeMoreButton) {
      seeMoreButton.click();
      await new Promise(resolve => setTimeout(resolve, 500));
      // Re-find element after expansion
      element = findBySelectors(selectors);
    }
  }

  const result = cleanText(getTextContent(element));

  console.log('About extraction:', {
    elementFound: !!element,
    result: result ? result.substring(0, 100) + '...' : null,
    selectors,
    elementHTML: element ? element.outerHTML.substring(0, 200) : 'null',
  });

  return result;
}

/**
 * Extract work experience
 */
async function extractExperiences(): Promise<ExperienceEntry[]> {
  const experiences: ExperienceEntry[] = [];

  // Main experience section selectors
  const sectionSelectors = [
    '[data-section="experience"]',
    '.pv-profile-section.experience-section',
    '#experience-section',
  ];

  console.log('Looking for experience sections with selectors:', sectionSelectors);

  for (const sectionSelector of sectionSelectors) {
    const section = document.querySelector(sectionSelector);
    if (section) {
      console.log('Found experience section:', sectionSelector);

      // Experience item selectors
      const itemSelectors = [
        '.pv-entity__position-group-pager li',
        '.pv-position-entity',
        '.experience-section .pv-profile-section__list-item',
        '.pv-entity__summary-info',
      ];

      for (const itemSelector of itemSelectors) {
        const items = section.querySelectorAll(itemSelector);
        if (items.length > 0) {
          console.log(`Found ${items.length} experience items with selector: ${itemSelector}`);

          for (const item of items) {
            const experience = extractExperienceEntry(item);
            if (experience.title || experience.company) {
              experiences.push(experience);
            }
          }
          break; // Use first working selector
        }
      }
      break; // Use first working section selector
    }
  }

  console.log('Extracted experiences:', experiences.length);
  return experiences;
}

/**
 * Extract single experience entry
 */
function extractExperienceEntry(element: Element): ExperienceEntry {
  // Title selectors
  const titleSelectors = [
    '.pv-entity__summary-info h3',
    '.profile-section-card__title',
    '.experience-item__title',
    'h3[data-field="title"]',
  ];

  // Company selectors
  const companySelectors = [
    '.pv-entity__secondary-title',
    '.profile-section-card__subtitle',
    '.experience-item__subtitle',
    'h4[data-field="company"]',
  ];

  // Date selectors
  const dateSelectors = [
    '.pv-entity__date-range time',
    '.profile-section-card__date-range',
    '.experience-item__date-range',
    '.date-range time',
  ];

  // Location selectors
  const locationSelectors = [
    '.pv-entity__location',
    '.profile-section-card__location',
    '.experience-item__location',
  ];

  // Description selectors
  const descriptionSelectors = [
    '.pv-entity__description',
    '.profile-section-card__description',
    '.experience-item__description',
  ];

  const title = cleanText(getTextContent(findBySelectors(titleSelectors, element)));
  const company = cleanText(getTextContent(findBySelectors(companySelectors, element)));
  const location = cleanText(getTextContent(findBySelectors(locationSelectors, element)));
  const description = cleanText(getTextContent(findBySelectors(descriptionSelectors, element)));

  // Extract dates
  const dateElements = findAllBySelectors(dateSelectors, element);
  let startDate: string | null = null;
  let endDate: string | null = null;

  if (dateElements.length >= 2) {
    startDate = cleanText(getTextContent(dateElements[0] as Element));
    endDate = cleanText(getTextContent(dateElements[1] as Element));
  } else if (dateElements.length === 1) {
    const dateText = cleanText(getTextContent(dateElements[0] as Element));
    if (dateText?.includes('Present')) {
      startDate = dateText.replace('Present', '').replace('-', '').trim();
      endDate = null;
    } else {
      startDate = dateText;
    }
  }

  return {
    title,
    company,
    location,
    startDate,
    endDate,
    description,
  };
}

/**
 * Extract education
 */
async function extractEducation(): Promise<EducationEntry[]> {
  const education: EducationEntry[] = [];

  const sectionSelectors = [
    '[data-section="education"]',
    '.pv-profile-section.education-section',
    '#education-section',
  ];

  const educationSection = findBySelectors(sectionSelectors);
  if (!educationSection) return education;

  const entrySelectors = [
    '.pv-profile-section__list-item',
    '.education-item',
    '.pv-education-entity',
  ];

  const educationElements = findAllBySelectors(entrySelectors, educationSection);

  for (const element of educationElements) {
    const entry = extractEducationEntry(element);
    if (entry.school) {
      education.push(entry);
    }
  }

  return education;
}

/**
 * Extract single education entry
 */
function extractEducationEntry(element: Element): EducationEntry {
  const schoolSelectors = [
    '.pv-entity__school-name',
    '.profile-section-card__title',
    '.education-item__title',
    'h3[data-field="school"]',
  ];

  const degreeSelectors = [
    '.pv-entity__degree-name',
    '.profile-section-card__subtitle',
    '.education-item__subtitle',
    'h4[data-field="degree"]',
  ];

  const fieldSelectors = [
    '.pv-entity__fos',
    '.profile-section-card__metadata',
    '.education-item__field',
  ];

  const dateSelectors = [
    '.pv-entity__dates time',
    '.profile-section-card__date-range',
    '.education-item__date-range',
  ];

  const school = cleanText(getTextContent(findBySelectors(schoolSelectors, element)));
  const degree = cleanText(getTextContent(findBySelectors(degreeSelectors, element)));
  const field = cleanText(getTextContent(findBySelectors(fieldSelectors, element)));

  // Extract dates
  const dateElements = findAllBySelectors(dateSelectors, element);
  let startDate: string | null = null;
  let endDate: string | null = null;

  if (dateElements.length >= 2) {
    startDate = cleanText(getTextContent(dateElements[0] as Element));
    endDate = cleanText(getTextContent(dateElements[1] as Element));
  }

  return {
    school,
    degree,
    field,
    startDate,
    endDate,
  };
}

/**
 * Extract skills (top 10 visible)
 */
async function extractSkills(): Promise<string[]> {
  const skills: string[] = [];

  const sectionSelectors = [
    '[data-section="skills"]',
    '.pv-profile-section.skills-section',
    '#skills-section',
  ];

  const skillsSection = findBySelectors(sectionSelectors);
  if (!skillsSection) return skills;

  const skillSelectors = [
    '.pv-skill-category-entity__name',
    '.skill-category-entity__name',
    '.skills-section__skill-name',
    '.pv-skill-entity__skill-name',
  ];

  const skillElements = findAllBySelectors(skillSelectors, skillsSection);

  for (const element of skillElements.slice(0, 10)) {
    // Top 10 skills
    const skillName = cleanText(getTextContent(element));
    if (skillName) {
      skills.push(skillName);
    }
  }

  return skills;
}

/**
 * Extract contact information
 */
async function extractContact(): Promise<ContactInfo | undefined> {
  const contact: ContactInfo = {};

  // Look for contact info section
  const contactSelectors = ['.pv-contact-info', '.contact-info', '[data-section="contact"]'];

  const contactSection = findBySelectors(contactSelectors);
  if (!contactSection) return undefined;

  // Extract email
  const emailSelectors = [
    'a[href^="mailto:"]',
    '.pv-contact-info__contact-type:contains("Email") + .pv-contact-info__contact-link',
  ];

  const emailElement = findBySelectors(emailSelectors, contactSection);
  if (emailElement) {
    const href = emailElement.getAttribute('href');
    if (href?.startsWith('mailto:')) {
      contact.email = href.replace('mailto:', '');
    }
  }

  // Extract websites
  const websiteSelectors = [
    'a[href^="http"]:not([href*="linkedin.com"])',
    '.pv-contact-info__contact-type:contains("Website") + .pv-contact-info__contact-link a',
  ];

  const websiteElements = findAllBySelectors(websiteSelectors, contactSection);
  const websites: string[] = [];

  for (const element of websiteElements) {
    const href = element.getAttribute('href');
    if (href && !href.includes('linkedin.com')) {
      websites.push(href);
    }
  }

  if (websites.length > 0) {
    contact.websites = websites;
  }

  return Object.keys(contact).length > 0 ? contact : undefined;
}
