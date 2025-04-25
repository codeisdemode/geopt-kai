import { apiRequest } from '@/lib/queryClient';

// Functions to interact with the OpenAI API via our backend

export async function simulateAIResponse(params: {
  query: string;
  websiteId: number;
  platform: string;
  url?: string;
}) {
  const response = await apiRequest('POST', '/api/simulate', params);
  return response.json();
}

export async function analyzeSchema(url: string, websiteId: number) {
  const response = await apiRequest('POST', '/api/crawl', { url, websiteId });
  return response.json();
}

export async function generateRecommendations(websiteId: number) {
  // Call the backend endpoint that generates AI-powered recommendations
  const response = await apiRequest('POST', `/api/websites/${websiteId}/generate-recommendations`);
  return response.json();
}

export async function listRecommendations(websiteId: number) {
  // Get existing recommendations
  const response = await apiRequest('GET', `/api/websites/${websiteId}/recommendations`);
  return response.json();
}

export async function analyzeEEAT(url: string, websiteId: number) {
  // This would be implemented to analyze E-E-A-T factors
  const response = await apiRequest('POST', '/api/crawl', { url, websiteId, analyzeEEAT: true });
  return response.json();
}
