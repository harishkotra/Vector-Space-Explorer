import { EmbeddingNode } from '../types';

/**
 * Calculates the cosine similarity between two numeric arrays.
 * Similarity = (A . B) / (||A|| * ||B||)
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a || !b || a.length !== b.length || a.length === 0) return 0;
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Calculates Euclidean distance between two coordinate arrays.
 */
export function euclideanDistance(a: number[], b: number[]): number {
  if (!a || !b || a.length !== b.length) return 0;
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

/**
 * Perform a fast Dual PCA (Principal Component Analysis) to project N-dimensional (D=1536) vectors 
 * onto a beautifully proportional 2D coordinate space inside [-0.75, 0.75].
 * 
 * Generates highly stable layout using deterministic power iteration starting points.
 */
export function runPCA(nodes: { word: string; vector: number[] }[]): { x: number; y: number }[] {
  const N = nodes.length;
  if (N === 0) return [];
  if (N === 1) return [{ x: 0, y: 0 }];
  
  const D = nodes[0].vector.length;
  
  // Clean proportional alignment for exactly two points to keep it beautiful
  if (N === 2) {
    const sim = cosineSimilarity(nodes[0].vector, nodes[1].vector);
    // Project spaced out on X based on dissimilarity (scaled between 0.2 and 0.8)
    const dist = Math.min(0.8, Math.max(0.2, 1.0 - sim));
    return [
      { x: -dist, y: -0.02 },
      { x: dist, y: 0.02 }
    ];
  }
  
  // 1. Center the high-dimensional data matrix
  const mean = new Array(D).fill(0);
  for (let j = 0; j < D; j++) {
    let sum = 0;
    for (let i = 0; i < N; i++) {
      sum += nodes[i].vector[j];
    }
    mean[j] = sum / N;
  }
  
  const X = new Array(N).fill(0).map((_, i) => {
    const v = new Array(D);
    for (let j = 0; j < D; j++) {
      v[j] = nodes[i].vector[j] - mean[j];
    }
    return v;
  });
  
  // 2. Compute the Gram matrix K = X * X^T (N x N)
  const K = new Array(N).fill(0).map((_, i) => {
    const row = new Array(N).fill(0);
    for (let j = 0; j < N; j++) {
      let dot = 0;
      for (let k = 0; k < D; k++) {
        dot += X[i][k] * X[j][k];
      }
      row[j] = dot;
    }
    return row;
  });
  
  // 3. Compute the 1st Principal Component using power iteration (deterministic seed)
  let v1 = new Array(N).fill(0).map((_, i) => Math.sin(i + 1.2) * 0.5);
  let norm1 = Math.sqrt(v1.reduce((sum, v) => sum + v * v, 0));
  if (norm1 > 0) v1 = v1.map(v => v / norm1);
  
  let l1 = 0;
  for (let iter = 0; iter < 150; iter++) {
    const w = new Array(N).fill(0);
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        w[i] += K[i][j] * v1[j];
      }
    }
    
    let simSum = 0;
    for (let i = 0; i < N; i++) simSum += v1[i] * w[i];
    
    const normW = Math.sqrt(w.reduce((sum, v) => sum + v * v, 0));
    if (normW < 1e-12) {
      l1 = 0;
      break;
    }
    v1 = w.map(v => v / normW);
    l1 = simSum;
  }
  
  // 4. Deflate matrix K to retrieve the 2nd orthogonal component: K2 = K - l1 * v1 * v1^T
  const K2 = new Array(N).fill(0).map((_, i) => {
    const row = new Array(N).fill(0);
    for (let j = 0; j < N; j++) {
      row[j] = K[i][j] - l1 * v1[i] * v1[j];
    }
    return row;
  });
  
  // 5. Compute the 2nd Principal Component using power iteration (deterministic seed)
  let v2 = new Array(N).fill(0).map((_, i) => Math.cos(i + 2.5) * 0.5);
  // Orthogonalize initial guess against v1
  const dotV1V2 = v2.reduce((sum, val, i) => sum + val * v1[i], 0);
  v2 = v2.map((val, i) => val - dotV1V2 * v1[i]);
  let norm2 = Math.sqrt(v2.reduce((sum, v) => sum + v * v, 0));
  if (norm2 > 0) v2 = v2.map(v => v / norm2);
  
  let l2 = 0;
  for (let iter = 0; iter < 150; iter++) {
    const w = new Array(N).fill(0);
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        w[i] += K2[i][j] * v2[j];
      }
    }
    
    let simSum = 0;
    for (let i = 0; i < N; i++) simSum += v2[i] * w[i];
    
    const normW = Math.sqrt(w.reduce((sum, v) => sum + v * v, 0));
    if (normW < 1e-12) {
      l2 = 0;
      break;
    }
    v2 = w.map(v => v / normW);
    l2 = simSum;
  }
  
  // Calculate raw projected components
  const s1 = Math.sqrt(Math.max(0, l1));
  const s2 = Math.sqrt(Math.max(0, l2));
  
  const rawCoords = new Array(N).fill(0).map((_, i) => {
    return {
      x: v1[i] * s1,
      y: v2[i] * s2
    };
  });
  
  // 6. Rescale to standard aesthetic system bounds [-0.75, 0.75]
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < N; i++) {
    const c = rawCoords[i];
    if (c.x < minX) minX = c.x;
    if (c.x > maxX) maxX = c.x;
    if (c.y < minY) minY = c.y;
    if (c.y > maxY) maxY = c.y;
  }
  
  const spanX = maxX - minX;
  const spanY = maxY - minY;
  
  return rawCoords.map((c, i) => {
    let px = 0;
    let py = 0;
    
    // Scale X coordinate
    if (spanX > 1e-6) {
      px = -0.7 + ((c.x - minX) / spanX) * 1.4;
    } else {
      // Balanced placement if no X variance exists
      px = -0.6 + (i / (N - 1)) * 1.2;
    }
    
    // Scale Y coordinate
    if (spanY > 1e-6) {
      py = -0.7 + ((c.y - minY) / spanY) * 1.4;
    } else {
      // Small orbiting wave visual effect to avoid dots overlapping
      py = Math.sin(i * Math.PI * 1.5) * 0.15;
    }
    
    return { x: px, y: py };
  });
}
