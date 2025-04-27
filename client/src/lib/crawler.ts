import { apiRequest } from '@/lib/queryClient';

// This module handles the website crawling functionality

export interface CrawlResult {
  page: {
    id: number;
    websiteId: number;
    url: string;
    title: string;
    content: string;
    hasSchema: boolean;
    schemaTypes: string[];
    eeatScore?: number;
  };
  schemaAnalysis: {
    hasSchema: boolean;
    schemaTypes: string[];
    completeness: number;
  };
}

export async function crawlUrl(url: string, websiteId: number): Promise<CrawlResult> {
  try {
    // Normalize the URL before sending it to the API
    const normalizedUrl = normalizeUrl(url);
    console.log(`Crawling normalized URL: ${normalizedUrl}`);
    
    const response = await apiRequest('POST', '/api/crawl', { url: normalizedUrl, websiteId });
    return await response.json();
  } catch (error) {
    console.error('Error crawling URL:', error);
    throw new Error(`Failed to crawl the URL: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function validateUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (e) {
    return false;
  }
}

export function extractHostname(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname;
  } catch (e) {
    return url;
  }
}

export function normalizeUrl(url: string): string {
  try {
    // First ensure URL has http/https
    let normalizedUrl = url;
    if (!url.startsWith('http')) {
      normalizedUrl = `https://${url}`;
    }
    
    // Use URL API to normalize the URL (handles paths, double slashes, etc.)
    const parsedUrl = new URL(normalizedUrl);
    
    // Clean up path with potential double slashes
    let path = parsedUrl.pathname;
    while (path.includes('//')) {
      path = path.replace('//', '/');
    }
    
    // Rebuild the URL
    parsedUrl.pathname = path;
    return parsedUrl.toString();
  } catch (e) {
    console.error("Error normalizing URL:", e);
    // If parsing fails, return the original with basic http check
    if (!url.startsWith('http')) {
      return `https://${url}`;
    }
    return url;
  }
}
