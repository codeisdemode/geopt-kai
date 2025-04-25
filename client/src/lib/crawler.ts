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
    const response = await apiRequest('POST', '/api/crawl', { url, websiteId });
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
  if (!url.startsWith('http')) {
    return `https://${url}`;
  }
  return url;
}
