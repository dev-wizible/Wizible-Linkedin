/**
 * LinkedIn profile data structure extracted from DOM
 */
export interface ProfileData {
  /** Full name from profile header */
  name: string | null;
  /** Professional headline/title */
  headline: string | null;
  /** Geographic location */
  location: string | null;
  /** About section content */
  about: string | null;
  /** Work experience entries */
  experiences: ExperienceEntry[];
  /** Education entries */
  education: EducationEntry[];
  /** Skills list (top 10 visible) */
  skills: string[];
  /** Contact information if available */
  contact?: ContactInfo | undefined;
  /** Timestamp when data was scraped */
  scrapedAt: string; // ISO string
  /** Profile URL */
  url: string;
  /** Any warnings or issues during scraping */
  warnings?: string[] | undefined;
}

export interface ExperienceEntry {
  /** Job title/position */
  title: string | null;
  /** Company name */
  company: string | null;
  /** Employment type (Full-time, Part-time, etc.) */
  employmentType?: string | null;
  /** Work location */
  location?: string | null;
  /** Start date (parsed from LinkedIn format) */
  startDate?: string | null;
  /** End date (null when "Present") */
  endDate?: string | null;
  /** Duration string (e.g., "2 yrs 3 mos") */
  duration?: string | null;
  /** Job description */
  description?: string | null;
}

export interface EducationEntry {
  /** School/university name */
  school: string | null;
  /** Degree type */
  degree?: string | null;
  /** Field of study */
  field?: string | null;
  /** Start date */
  startDate?: string | null;
  /** End date */
  endDate?: string | null;
  /** Activities and societies */
  activities?: string | null;
}

export interface ContactInfo {
  /** Email address if visible */
  email?: string;
  /** Personal websites/portfolios */
  websites?: string[];
}

/**
 * Cache entry structure for storing profile data
 */
export interface CacheEntry {
  data: ProfileData;
  timestamp: number;
  ttl: number; // Time to live in milliseconds
}

/**
 * Scraper configuration options
 */
export interface ScraperOptions {
  /** Maximum time to wait for elements to load */
  timeout?: number;
  /** Whether to auto-scroll to trigger lazy loading */
  autoScroll?: boolean;
  /** Debug mode for detailed logging */
  debug?: boolean;
}