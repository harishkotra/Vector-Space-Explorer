export interface Settings {
  baseUrl: string;
  apiKey: string;
  model: string;
  inferenceModel: string; // Chat/LLM model for semantic explanation
  theme: 'light' | 'dark'; // The visual appearance mode
  demoMode: boolean; // True if the user is playing in Demo mode with premium mock embeddings
}

export interface EmbeddingNode {
  id: string; // unique ID
  word: string; // stored word
  vector: number[]; // high-dimensional float array
  x: number; // projected 2D coordinate inside [-1, 1]
  y: number; // projected 2D coordinate inside [-1, 1]
  timestamp: number;
  
  // Game mode attributes
  isGuess?: boolean;
  similarityToTarget?: number; // similarity to secret word in Mode B
  
  // Custom metadata
  color?: string;
  source?: 'sandbox' | 'game' | 'math';
}

export type AppMode = 'sandbox' | 'game' | 'math';

export interface GameState {
  secretWord: string;
  totalGuesses: number;
  isWon: boolean;
  history: string[]; // List of historical guesses
}

export interface MathFormula {
  word1: string;
  word2: string;
  word3: string;
}

export interface HistoryPayload {
  endpoint: string;
  model: string;
  requestHeaders: Record<string, string>;
  requestBody: string;
  responseBody: string;
  timestamp: number;
}
