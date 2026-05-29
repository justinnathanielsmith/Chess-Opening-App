
import { useState, useEffect, useCallback, useRef } from 'react';

const globalEvalCache = new Map<string, string>();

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
      const cacheKey = `${fen}_${depth}`;
      if (globalEvalCache.has(cacheKey)) {
        return resolve(globalEvalCache.get(cacheKey)!);
      }

      if (!workerRef.current) return resolve('0.0');

      const worker = workerRef.current;
      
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
              resolve(value > 0 ? `+${score}` : score);
            } else {
              resolve(`#${value}`); // Mate in X
            }
            
            // Once we get a score for the desired depth, stop
            if (line.includes(`depth ${depth}`)) {
              const finalScore = type === 'cp' ? (value > 0 ? `+${(value / 100).toFixed(1)}` : (value / 100).toFixed(1)) : `#${value}`;
              globalEvalCache.set(cacheKey, finalScore);
              worker.removeEventListener('message', onMessage);
              worker.postMessage('stop');
            }
          }
        }
      };

      worker.addEventListener('message', onMessage);
      worker.postMessage(`position fen ${fen}`);
      worker.postMessage(`go depth ${depth}`);
    });
  }, []);

  return { evaluate, isReady };
}
