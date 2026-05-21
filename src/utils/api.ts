import { Settings, HistoryPayload } from '../types';
import { generateMockEmbedding } from './mockEmbeddings';

// In-Memory cache of embeddings fallback
const memoryEmbeddingCache: Record<string, number[]> = {};

/**
 * Normalizes a word input: trimmed and converted to lowercase.
 */
export function normalizeWord(word: string): string {
  return word.toLowerCase().trim();
}

/**
 * Retrieves the local cache key based on the selected embedding model.
 */
function getCacheKey(word: string, model: string): string {
  const norm = normalizeWord(word);
  return `vse_cache_${model}_${norm}`;
}

/**
 * Saves an embedding to persistent localStorage & memory cache.
 */
export function cacheEmbedding(word: string, model: string, vector: number[]): void {
  const norm = normalizeWord(word);
  memoryEmbeddingCache[`${model}_${norm}`] = vector;
  try {
    const key = getCacheKey(word, model);
    localStorage.setItem(key, JSON.stringify(vector));
  } catch (err) {
    console.warn("Could not save to localStorage: Space limit reached or private browsing.", err);
  }
}

/**
 * Retrieves an embedding from memory cache or persistent localStorage.
 */
export function getCachedEmbedding(word: string, model: string): number[] | null {
  const norm = normalizeWord(word);
  // Checked in-memory cache first
  if (memoryEmbeddingCache[`${model}_${norm}`]) {
    return memoryEmbeddingCache[`${model}_${norm}`];
  }
  
  // Try localStorage
  try {
    const key = getCacheKey(word, model);
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Cache in memory for faster subsequent fetches
        memoryEmbeddingCache[`${model}_${norm}`] = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.warn("Could not read from localStorage cache", err);
  }
  
  return null;
}

/**
 * Main function to fetch an embedding for a specific word.
 * Automatically checks cache first to optimize user tokens and local balance.
 * Returns both the vector and a HistoryPayload describing the request interaction.
 */
export async function fetchWordEmbedding(
  word: string, 
  settings: Settings
): Promise<{ vector: number[]; payload: HistoryPayload | null }> {
  const norm = normalizeWord(word);
  if (!norm) {
    throw new Error("Input string is empty");
  }

  // Check cache first (works even in Demo Mode to make custom weights instantly available)
  const cached = getCachedEmbedding(norm, settings.model);
  if (cached) {
    return {
      vector: cached,
      payload: {
        endpoint: "LOCALCACHE",
        model: settings.model,
        requestHeaders: { "X-Cache-Status": "HIT_LOCAL_PERSISTENCE" },
        requestBody: JSON.stringify({ word: norm, message: "Retrieved instantly from browser localStorage cache (Saved API usage)" }, null, 2),
        responseBody: JSON.stringify({
          object: "embedding",
          data: [{
            object: "embedding",
            index: 0,
            embedding: [cached[0], cached[1], cached[2], "...", cached[cached.length - 1]]
          }],
          model: settings.model,
          usage: { prompt_tokens: 0, total_tokens: 0, note: "0 cost, loaded from local cache" }
        }, null, 2),
        timestamp: Date.now()
      }
    };
  }

  // Handle Demo Mode
  if (settings.demoMode) {
    const vector = generateMockEmbedding(norm);
    cacheEmbedding(norm, settings.model, vector);
    
    return {
      vector,
      payload: {
        endpoint: "DEMO_SIMULATOR",
        model: settings.model,
        requestHeaders: { "Content-Type": "application/json", "X-Sandbox-Mode": "ACTIVE" },
        requestBody: JSON.stringify({ input: norm, model: settings.model }, null, 2),
        responseBody: JSON.stringify({
          object: "list",
          data: [{
            object: "embedding",
            index: 0,
            embedding: [vector[0], vector[1], vector[2], "...", vector[vector.length - 1]]
          }],
          model: `${settings.model}-simulated-engine`,
          usage: { prompt_tokens: 1, total_tokens: 1, notice: "Simulated vector - Free Sandbox mode active." }
        }, null, 2),
        timestamp: Date.now()
      }
    };
  }

  // Proceed with direct API fetch
  const endpoint = `${settings.baseUrl}/embeddings`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  
  if (settings.apiKey) {
    headers["Authorization"] = `Bearer ${settings.apiKey}`;
  }

  const reqBodyObj = {
    input: norm,
    model: settings.model
  };
  const requestBodyStr = JSON.stringify(reqBodyObj, null, 2);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: requestBodyStr
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorParsed;
      try {
        errorParsed = JSON.parse(errorText);
      } catch {
        errorParsed = errorText;
      }
      
      const errMsg = errorParsed?.error?.message || `HTTP ${response.status}: ${response.statusText}`;
      throw new Error(errMsg);
    }

    const data = await response.json();
    const vector = data?.data?.[0]?.embedding;

    if (!Array.isArray(vector) || vector.length === 0) {
      throw new Error(`Invalid response structure: expected 'data[0].embedding' array. Received: ${JSON.stringify(data)}`);
    }

    // Save success response to local caches
    cacheEmbedding(norm, settings.model, vector);

    const payload: HistoryPayload = {
      endpoint,
      model: settings.model,
      requestHeaders: {
        ...headers,
        "Authorization": settings.apiKey ? "Bearer sk-proj-****************" : "None"
      },
      requestBody: requestBodyStr,
      responseBody: JSON.stringify(data, null, 2),
      timestamp: Date.now()
    };

    return { vector, payload };
  } catch (error: any) {
    throw new Error(error.message || "An unexpected network error occurred while querying the API.");
  }
}

/**
 * Prompts the configured LLM for general completions, explanations or game clues.
 * Uses the user-defined base URL, API key, and custom Inference model.
 */
export async function requestAIInference(
  systemMessage: string,
  userMessage: string,
  settings: Settings
): Promise<string> {
  if (settings.demoMode) {
    // Generate simulated context-aware educational completions to keep the app immediately playable
    await new Promise(resolve => setTimeout(resolve, 800)); // natural reading pace
    if (userMessage.includes("clue")) {
      return "💡 [AI Oracle Hint (Demo)] Try thinking of things that are more physical, elementary, or fundamental to our universe and science streams.";
    }
    return `📚 [AI Semantic Analysis (Demo - Configured Model: ${settings.inferenceModel})]:
The semantic alignment confirms a strong connection! These concepts often overlap in scientific literature and human taxonomy, demonstrating the dense proximity of their structural weights in high-dimensional mental projections, similar to how neural networks cluster them.`;
  }

  const endpoint = `${settings.baseUrl}/chat/completions`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  
  if (settings.apiKey) {
    headers["Authorization"] = `Bearer ${settings.apiKey}`;
  }

  const reqBody = {
    model: settings.inferenceModel,
    messages: [
      { role: "system", content: systemMessage },
      { role: "user", content: userMessage }
    ],
    temperature: 0.7
  };

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(reqBody)
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorParsed;
      try {
        errorParsed = JSON.parse(errorText);
      } catch {
        errorParsed = errorText;
      }
      const errMsg = errorParsed?.error?.message || `HTTP ${response.status}: ${response.statusText}`;
      throw new Error(errMsg);
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (!reply) {
      throw new Error("No response content from LLM provider");
    }
    return reply;
  } catch (error: any) {
    throw new Error(error.message || "An unexpected error occurred during AI Inference.");
  }
}
