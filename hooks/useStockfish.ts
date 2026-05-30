
import { useState, useEffect, useCallback, useRef } from 'react';

const evaluationCache = new Map<string, string>();

export function useStockfish() {
  const workerRef = useRef<Worker | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Loading Stockfish from a CDN as a Worker
    const blob = new Blob([
      `importScripts('https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js');`
    ], { type: 'application/javascript' });
    
    const worker = new Worker(URL.createObjectURL(blob));
    workerRef.current = worker;

    worker.onmessage = (e) => {
      const msg = e.data;
      if (msg === 'uciok') {
        setIsReady(true);
      }
    };

    worker.postMessage('uci');
    worker.postMessage('isready');

    return () => {
      worker.terminate();
    };
  }, []);

  const evaluate = useCallback((fen: string, depth: number = 12): Promise<string> => {
    return new Promise((resolve) => {
      const cacheKey = `${fen}@${depth}`;
      if (evaluationCache.has(cacheKey)) {
        return resolve(evaluationCache.get(cacheKey)!);
      }

      if (!workerRef.current) return resolve('0.0');

      const worker = workerRef.current;
      let latestScore = '0.0';
      
      const onMessage = (e: MessageEvent) => {
        const line = e.data;
        
        // We look for info lines containing scores
        if (line.includes('score')) {
          const scoreMatch = line.match(/score (cp|mate) (-?\d+)/);
          if (scoreMatch) {
            const type = scoreMatch[1];
            const value = parseInt(scoreMatch[2]);
            
            // Format evaluation
            if (type === 'cp') {
              const score = (value / 100).toFixed(1);
              latestScore = value > 0 ? `+${score}` : score;
            } else {
              latestScore = `#${value}`; // Mate in X
            }
            
            // Resolve only once the desired depth calculation is fully complete
            if (line.includes(`depth ${depth}`)) {
              worker.removeEventListener('message', onMessage);
              worker.postMessage('stop');
              evaluationCache.set(cacheKey, latestScore);
              resolve(latestScore);
            }
          }
        } else if (line.includes('bestmove')) {
          // Fallback: Engine finished searching or found a mate before reaching the requested depth
          worker.removeEventListener('message', onMessage);
          evaluationCache.set(cacheKey, latestScore);
          resolve(latestScore);
        }
      };

      worker.addEventListener('message', onMessage);
      worker.postMessage(`position fen ${fen}`);
      worker.postMessage(`go depth ${depth}`);
    });
  }, []);

  return { evaluate, isReady };
}
