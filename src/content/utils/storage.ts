/**
 * Storage utilities for caching profile data
 * Uses Chrome storage API with TTL and cleanup
 */

import type { ProfileData, CacheEntry } from '../../types/profile';

// Cache configuration
const CACHE_TTL = 60 * 60 * 1000; // 1 hour in milliseconds
const CACHE_PREFIX = 'profile_cache_';
const SETTINGS_PREFIX = 'ls_settings_';

/**
 * Save profile data to cache
 */
export async function saveProfileCache(url: string, data: ProfileData): Promise<boolean> {
  try {
    const cacheKey = getCacheKey(url);
    const cacheEntry: CacheEntry = {
      data,
      timestamp: Date.now(),
      ttl: CACHE_TTL,
    };

    await chrome.storage.local.set({ [cacheKey]: cacheEntry });
    return true;
  } catch (error) {
    console.error('Failed to save profile cache:', error);
    return false;
  }
}

/**
 * Load profile data from cache
 */
export async function loadProfileCache(url: string): Promise<ProfileData | null> {
  try {
    const cacheKey = getCacheKey(url);
    const result = await chrome.storage.local.get(cacheKey);
    const cacheEntry = result[cacheKey] as CacheEntry | undefined;

    if (!cacheEntry) {
      return null;
    }

    // Check if cache has expired
    const now = Date.now();
    if (now > cacheEntry.timestamp + cacheEntry.ttl) {
      // Remove expired cache
      await chrome.storage.local.remove(cacheKey);
      return null;
    }

    return cacheEntry.data;
  } catch (error) {
    console.error('Failed to load profile cache:', error);
    return null;
  }
}

/**
 * Clear cache for specific URL
 */
export async function clearProfileCache(url: string): Promise<boolean> {
  try {
    const cacheKey = getCacheKey(url);
    await chrome.storage.local.remove(cacheKey);
    return true;
  } catch (error) {
    console.error('Failed to clear profile cache:', error);
    return false;
  }
}

/**
 * Clear all cached profiles
 */
export async function clearAllProfileCache(): Promise<boolean> {
  try {
    const storage = await chrome.storage.local.get();
    const cacheKeys = Object.keys(storage).filter(key => key.startsWith(CACHE_PREFIX));
    
    if (cacheKeys.length > 0) {
      await chrome.storage.local.remove(cacheKeys);
    }
    
    return true;
  } catch (error) {
    console.error('Failed to clear all profile cache:', error);
    return false;
  }
}

/**
 * Check if profile is cached and not expired
 */
export async function isProfileCached(url: string): Promise<boolean> {
  const cached = await loadProfileCache(url);
  return cached !== null;
}

/**
 * Get cache key for URL
 */
function getCacheKey(url: string): string {
  // Normalize URL to handle different formats
  const normalizedUrl = normalizeLinkedInUrl(url);
  return `${CACHE_PREFIX}${btoa(normalizedUrl)}`;
}

/**
 * Normalize LinkedIn URL for consistent caching
 */
function normalizeLinkedInUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    // Remove query parameters and hash
    return `${urlObj.origin}${urlObj.pathname}`;
  } catch {
    // Fallback if URL parsing fails
    return url.split('?')[0]?.split('#')[0] ?? url;
  }
}

/**
 * Save extension settings
 */
export async function saveSetting<T>(key: string, value: T): Promise<boolean> {
  try {
    const settingKey = `${SETTINGS_PREFIX}${key}`;
    await chrome.storage.local.set({ [settingKey]: value });
    return true;
  } catch (error) {
    console.error('Failed to save setting:', error);
    return false;
  }
}

/**
 * Load extension setting
 */
export async function loadSetting<T>(key: string, defaultValue: T): Promise<T> {
  try {
    const settingKey = `${SETTINGS_PREFIX}${key}`;
    const result = await chrome.storage.local.get(settingKey);
    return result[settingKey] ?? defaultValue;
  } catch (error) {
    console.error('Failed to load setting:', error);
    return defaultValue;
  }
}

/**
 * Remove extension setting
 */
export async function removeSetting(key: string): Promise<boolean> {
  try {
    const settingKey = `${SETTINGS_PREFIX}${key}`;
    await chrome.storage.local.remove(settingKey);
    return true;
  } catch (error) {
    console.error('Failed to remove setting:', error);
    return false;
  }
}

/**
 * Get storage usage information
 */
export async function getStorageInfo(): Promise<{
  cacheCount: number;
  settingsCount: number;
  totalBytes: number;
}> {
  try {
    const storage = await chrome.storage.local.get();
    const entries = Object.entries(storage);
    
    const cacheCount = entries.filter(([key]) => key.startsWith(CACHE_PREFIX)).length;
    const settingsCount = entries.filter(([key]) => key.startsWith(SETTINGS_PREFIX)).length;
    
    // Estimate bytes (rough calculation)
    const totalBytes = JSON.stringify(storage).length;
    
    return {
      cacheCount,
      settingsCount,
      totalBytes,
    };
  } catch (error) {
    console.error('Failed to get storage info:', error);
    return {
      cacheCount: 0,
      settingsCount: 0,
      totalBytes: 0,
    };
  }
}

/**
 * Clean up expired cache entries
 */
export async function cleanupExpiredCache(): Promise<number> {
  try {
    const storage = await chrome.storage.local.get();
    const now = Date.now();
    const keysToRemove: string[] = [];

    for (const [key, value] of Object.entries(storage)) {
      if (key.startsWith(CACHE_PREFIX)) {
        const cacheEntry = value as CacheEntry;
        if (now > cacheEntry.timestamp + cacheEntry.ttl) {
          keysToRemove.push(key);
        }
      }
    }

    if (keysToRemove.length > 0) {
      await chrome.storage.local.remove(keysToRemove);
    }

    return keysToRemove.length;
  } catch (error) {
    console.error('Failed to cleanup expired cache:', error);
    return 0;
  }
}

/**
 * Export all cached data for backup
 */
export async function exportCacheData(): Promise<Record<string, unknown>> {
  try {
    const storage = await chrome.storage.local.get();
    const cacheData: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(storage)) {
      if (key.startsWith(CACHE_PREFIX)) {
        cacheData[key] = value;
      }
    }

    return cacheData;
  } catch (error) {
    console.error('Failed to export cache data:', error);
    return {};
  }
}

/**
 * Import cached data from backup
 */
export async function importCacheData(data: Record<string, unknown>): Promise<boolean> {
  try {
    // Validate that all keys are cache keys
    const validData: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      if (key.startsWith(CACHE_PREFIX)) {
        validData[key] = value;
      }
    }

    if (Object.keys(validData).length > 0) {
      await chrome.storage.local.set(validData);
    }

    return true;
  } catch (error) {
    console.error('Failed to import cache data:', error);
    return false;
  }
}