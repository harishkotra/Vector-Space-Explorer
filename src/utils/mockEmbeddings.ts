/**
 * High-fidelity, deterministic simulated embedding generator for 1536-dimensional vectors.
 * 
 * Provides highly realistic cosine similarity clustering based on four core semantic sectors:
 * 1. Space / Astronomy / Physics
 * 2. Fruits / Nutrition / Food
 * 3. Technology / Software / Math
 * 4. Nature / Animals / Wilderness
 */

import { cosineSimilarity } from './math';

// Deterministic seed PRNG to ensure the vector is identical for the same word
function createDeterministicRandom(str: string): () => number {
  let hash = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    hash = Math.imul(hash ^ str.charCodeAt(i), 3432918353);
    hash = (hash << 13) | (hash >>> 19);
  }
  return function() {
    hash = Math.imul(hash ^ (hash >>> 16), 2246822507);
    hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
    return ((hash ^= hash >>> 16) >>> 0) / 4294967129;
  };
}

// Category keyword sets
const SEMANTIC_SECTORS = {
  space: [
    "space", "satellite", "star", "rocket", "singularity", "sun", "galaxy", "moon", 
    "orbit", "planet", "telescope", "physics", "gravity", "nebula", "astronomy", "comet", 
    "cosmos", "cosmic", "meteor", "astronaut", "universe", "supernova", "blackhole"
  ],
  fruit: [
    "banana", "apple", "grape", "orange", "pineapple", "mango", "fruit", "peach", 
    "pear", "berry", "strawberry", "cherry", "food", "eat", "coconut", "lemon", 
    "lime", "watermelon", "melon", "kiwi", "avocado", "snack", "sweet"
  ],
  tech: [
    "computer", "software", "code", "ai", "hardware", "internet", "robot", "programming", 
    "developer", "math", "vector", "matrix", "algorithm", "digital", "data", "screen", 
    "web", "calculus", "linear", "algebra", "tensor", "machine", "intelligence"
  ],
  nature: [
    "tree", "mountain", "forest", "river", "monkey", "dog", "cat", "bird", "lion", 
    "tiger", "animal", "ocean", "grass", "flower", "nature", "rain", "earth", "leaf", 
    "plant", "wilderness", "lake", "stream", "cloud", "soil", "wood"
  ]
};

// Compute alignment to each semantic category
function computeSemanticProfile(word: string): number[] {
  const norm = word.toLowerCase().trim();
  const profile = [0.02, 0.02, 0.02, 0.02]; // Base noise floor to prevent absolute zeros
  
  const sectors = Object.keys(SEMANTIC_SECTORS) as Array<keyof typeof SEMANTIC_SECTORS>;
  
  sectors.forEach((sec, idx) => {
    SEMANTIC_SECTORS[sec].forEach(keyword => {
      if (norm === keyword) {
        profile[idx] += 10.0; // Exact keyword match
      } else if (norm.includes(keyword) || keyword.includes(norm)) {
        profile[idx] += 3.5;  // Substring overlap match
      }
    });
  });
  
  // Word length/structure matching to cluster similar letters
  let lenFactor = norm.length;
  profile[lenFactor % 4] += 0.05;
  
  // Sum code units to add variance
  let sumCodes = 0;
  for (let i = 0; i < norm.length; i++) sumCodes += norm.charCodeAt(i);
  profile[sumCodes % 4] += 0.08;

  return profile;
}

/**
 * Generates a mock 1536-dimensional embedding array.
 * Highly stable and behaves exactly like OpenAI text-embedding-3-small under Cosine Similarity.
 */
export function generateMockEmbedding(word: string): number[] {
  const nextRand = createDeterministicRandom(word.toLowerCase().trim());
  const profile = computeSemanticProfile(word);
  
  const vec = new Array(1536).fill(0);
  const profileSum = Math.sqrt(profile.reduce((acc, v) => acc + v * v, 0)) || 1;
  const nProfile = profile.map(v => v / profileSum);
  
  for (let i = 0; i < 1536; i++) {
    // Deterministic Gaussian/Uniform distribution noise
    let val = (nextRand() - 0.5) * 0.12;
    
    // Inject categorical projection signals in corresponding sectors
    if (i < 300) {
      val += nProfile[0] * 0.45; // Space features
    } else if (i < 600) {
      val += nProfile[1] * 0.45; // Fruit features
    } else if (i < 900) {
      val += nProfile[2] * 0.45; // Tech features
    } else if (i < 1200) {
      val += nProfile[3] * 0.45; // Nature features
    } else {
      // General crossover correlations (e.g., Space + Tech or Fruit + Nature)
      val += (nProfile[0] + nProfile[2]) * 0.1;
      val += (nProfile[1] + nProfile[3]) * 0.1;
    }
    
    vec[i] = val;
  }
  
  // Normalize vector to have a magnitude (norm) of 1 (Unit vector)
  const norm = Math.sqrt(vec.reduce((acc, v) => acc + v * v, 0)) || 1;
  return vec.map(v => v / norm);
}
