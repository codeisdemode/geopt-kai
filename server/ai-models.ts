import OpenAI from "openai";

/*
Follow these instructions when using this file:
1. OpenAI Models Available:
   - o3: Most powerful reasoning model for complex analysis ($2 input, $8 output per 1M tokens)
   - gpt-4o: Well-rounded model for general tasks
   - gpt-4o-mini: Fast, cost-effective model
2. Use o3 for complex reasoning, multi-step analysis, and advanced GEO optimization
3. Use response_format: { type: "json_object" } option for structured responses
*/

// OpenAI client with access to latest models including o3
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface AISimulationRequest {
  websiteId: number;
  websiteUrl: string;
  query: string;
  platform: string;
  context?: string;
}

export interface AISimulationResult {
  platform: string;
  query: string;
  included: boolean;
  confidence: number;
  reasoning: string;
  suggestedResponse: string;
  improvements: string[];
  citations?: string[];
  model: string;
}

export async function simulateOpenAI(request: AISimulationRequest): Promise<AISimulationResult> {
  const { query, websiteUrl, context } = request;
  
  const prompt = `You are simulating how OpenAI's GPT-4o model would respond to a user query, specifically analyzing whether and how it would cite or reference a particular website.

Query: "${query}"
Website URL: "${websiteUrl}"
${context ? `Additional Context: ${context}` : ''}

Analyze this scenario and provide a JSON response with the following structure:
{
  "included": boolean, // Whether the website would likely be referenced in the response
  "confidence": number, // Confidence score 0-1 for the inclusion assessment
  "reasoning": "string", // Detailed explanation of why the website would/wouldn't be included
  "suggestedResponse": "string", // How the AI would likely phrase its response regarding this website
  "improvements": ["string"], // Specific suggestions to improve the website's chances of being cited
  "citations": ["string"] // Potential citation phrases the AI might use
}

Consider factors like:
- Content relevance and quality
- Website authority and trustworthiness
- Freshness and accuracy of information
- How well the content directly answers the query
- Technical SEO and accessibility`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024
      messages: [
        {
          role: "system",
          content: "You are an expert AI researcher analyzing how language models cite and reference web content. Provide detailed, actionable analysis in JSON format."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 1500
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      platform: "OpenAI GPT-4o",
      query,
      included: result.included || false,
      confidence: Math.min(Math.max(result.confidence || 0, 0), 1),
      reasoning: result.reasoning || "Unable to generate reasoning",
      suggestedResponse: result.suggestedResponse || "No response generated",
      improvements: result.improvements || [],
      citations: result.citations || [],
      model: "gpt-4o"
    };
  } catch (error) {
    console.error("OpenAI simulation error:", error);
    throw new Error(`OpenAI simulation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function simulatePerplexity(request: AISimulationRequest): Promise<AISimulationResult> {
  // For now, simulate Perplexity using OpenAI with a different prompt style
  const { query, websiteUrl, context } = request;
  
  const prompt = `You are simulating how Perplexity AI would respond to a user query. Perplexity focuses heavily on real-time web search and citation of current sources.

Query: "${query}"
Website URL: "${websiteUrl}"
${context ? `Additional Context: ${context}` : ''}

Analyze this scenario from Perplexity's perspective and provide a JSON response:
{
  "included": boolean,
  "confidence": number,
  "reasoning": "string",
  "suggestedResponse": "string",
  "improvements": ["string"],
  "citations": ["string"]
}

Consider Perplexity's characteristics:
- Heavy emphasis on recent, up-to-date information
- Strong preference for authoritative sources
- Uses real-time web search
- Provides numbered citations in responses
- Favors content that directly answers questions`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" 
      messages: [
        {
          role: "system",
          content: "You are simulating Perplexity AI's citation behavior. Focus on real-time relevance and authoritative sourcing patterns."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 1500
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      platform: "Perplexity AI",
      query,
      included: result.included || false,
      confidence: Math.min(Math.max(result.confidence || 0, 0), 1),
      reasoning: result.reasoning || "Unable to generate reasoning",
      suggestedResponse: result.suggestedResponse || "No response generated",
      improvements: result.improvements || [],
      citations: result.citations || [],
      model: "gpt-4o-perplexity-simulation"
    };
  } catch (error) {
    console.error("Perplexity simulation error:", error);
    throw new Error(`Perplexity simulation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function simulateGoogleSGE(request: AISimulationRequest): Promise<AISimulationResult> {
  const { query, websiteUrl, context } = request;
  
  const prompt = `You are simulating how Google's Search Generative Experience (SGE) would handle a user query and whether it would cite a specific website.

Query: "${query}"
Website URL: "${websiteUrl}"
${context ? `Additional Context: ${context}` : ''}

Analyze this from Google SGE's perspective and provide a JSON response:
{
  "included": boolean,
  "confidence": number,
  "reasoning": "string",
  "suggestedResponse": "string",
  "improvements": ["string"],
  "citations": ["string"]
}

Consider Google SGE's characteristics:
- Integrates with Google's search index and ranking factors
- Prioritizes E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness)
- Uses existing SEO signals and PageRank
- Favors well-structured content with clear answers
- Considers user intent and search behavior patterns`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o"
      messages: [
        {
          role: "system",
          content: "You are simulating Google SGE's content selection and citation patterns. Focus on SEO factors and search ranking signals."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 1500
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      platform: "Google SGE",
      query,
      included: result.included || false,
      confidence: Math.min(Math.max(result.confidence || 0, 0), 1),
      reasoning: result.reasoning || "Unable to generate reasoning",
      suggestedResponse: result.suggestedResponse || "No response generated",
      improvements: result.improvements || [],
      citations: result.citations || [],
      model: "gpt-4o-google-sge-simulation"
    };
  } catch (error) {
    console.error("Google SGE simulation error:", error);
    throw new Error(`Google SGE simulation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function simulateBingChat(request: AISimulationRequest): Promise<AISimulationResult> {
  const { query, websiteUrl, context } = request;
  
  const prompt = `You are simulating how Microsoft's Bing Chat (Copilot) would respond to a user query and whether it would cite a specific website.

Query: "${query}"
Website URL: "${websiteUrl}"
${context ? `Additional Context: ${context}` : ''}

Analyze this from Bing Chat's perspective and provide a JSON response:
{
  "included": boolean,
  "confidence": number,
  "reasoning": "string",
  "suggestedResponse": "string",
  "improvements": ["string"],
  "citations": ["string"]
}

Consider Bing Chat's characteristics:
- Uses web search capabilities for real-time information
- Provides conversational responses with citations
- Emphasizes factual accuracy and source verification
- Uses numbered reference format [1], [2], etc.
- Balances being helpful while being cautious about misinformation`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o"
      messages: [
        {
          role: "system",
          content: "You are simulating Microsoft Bing Chat's citation behavior. Focus on factual accuracy and source verification patterns."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 1500
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      platform: "Bing Chat",
      query,
      included: result.included || false,
      confidence: Math.min(Math.max(result.confidence || 0, 0), 1),
      reasoning: result.reasoning || "Unable to generate reasoning",
      suggestedResponse: result.suggestedResponse || "No response generated",
      improvements: result.improvements || [],
      citations: result.citations || [],
      model: "gpt-4o-bing-chat-simulation"
    };
  } catch (error) {
    console.error("Bing Chat simulation error:", error);
    throw new Error(`Bing Chat simulation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function simulateO3Advanced(request: AISimulationRequest): Promise<AISimulationResult> {
  const { query, websiteUrl, context } = request;
  
  const prompt = `You are conducting an advanced multi-step analysis using OpenAI's o3 reasoning model to evaluate how AI search engines would cite and reference web content. This requires deep reasoning across multiple factors.

Query: "${query}"
Website URL: "${websiteUrl}"
${context ? `Additional Context: ${context}` : ''}

Perform a comprehensive multi-step analysis:

Step 1: Content Quality Assessment
- Analyze content depth, accuracy, and authority signals
- Evaluate information freshness and source credibility
- Assess content structure and readability

Step 2: Query-Content Alignment
- Determine semantic relevance between query and content
- Identify direct answer potential
- Evaluate content comprehensiveness for the query

Step 3: AI Citation Probability Modeling
- Model likelihood of citation based on content factors
- Consider competition from other potential sources
- Analyze unique value proposition of this content

Step 4: Multi-Platform Reasoning
- Reason about how different AI systems prioritize sources
- Consider platform-specific ranking factors
- Evaluate cross-platform citation consistency

Provide detailed analysis in JSON format:
{
  "included": boolean,
  "confidence": number,
  "reasoning": "string",
  "suggestedResponse": "string",
  "improvements": ["string"],
  "citations": ["string"],
  "advancedInsights": {
    "contentQualityScore": number,
    "queryAlignment": number,
    "competitiveAnalysis": "string",
    "platformSpecificFactors": ["string"],
    "riskFactors": ["string"]
  }
}

Use advanced reasoning to provide the most accurate assessment possible.`;

  try {
    const response = await openai.chat.completions.create({
      model: "o3", // Use o3 for advanced reasoning
      messages: [
        {
          role: "system",
          content: "You are an expert AI researcher using advanced reasoning to analyze content citation patterns. Use step-by-step reasoning to provide the most accurate analysis possible."
        },
        {
          role: "user", 
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      // o3 only supports default temperature (1), removed custom temperature
      max_completion_tokens: 2000 // o3 uses max_completion_tokens instead of max_tokens
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      platform: "OpenAI o3 Advanced",
      query,
      included: result.included || false,
      confidence: Math.min(Math.max(result.confidence || 0, 0), 1),
      reasoning: result.reasoning || "Unable to generate advanced reasoning",
      suggestedResponse: result.suggestedResponse || "No response generated",
      improvements: result.improvements || [],
      citations: result.citations || [],
      model: "o3"
    };
  } catch (error) {
    console.error("o3 advanced simulation error:", error);
    throw new Error(`o3 advanced simulation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function simulateAI(request: AISimulationRequest): Promise<AISimulationResult> {
  const { platform } = request;
  
  switch (platform.toLowerCase()) {
    case 'openai gpt-4o':
    case 'openai':
    case 'chatgpt':
      return simulateOpenAI(request);
    
    case 'openai o3':
    case 'o3':
    case 'o3 advanced':
      return simulateO3Advanced(request);
    
    case 'perplexity':
    case 'perplexity ai':
      return simulatePerplexity(request);
    
    case 'google sge':
    case 'google':
      return simulateGoogleSGE(request);
    
    case 'bing chat':
    case 'bing':
    case 'copilot':
      return simulateBingChat(request);
    
    default:
      // Default to OpenAI if platform not recognized
      return simulateOpenAI({ ...request, platform: 'OpenAI GPT-4o' });
  }
}