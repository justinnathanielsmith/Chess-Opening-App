
import { MasteryData, OpeningRepertoire } from '../types';

const MASTERY_KEY = 'gm_mastery_vault';
const CUSTOM_REPERTOIRES_KEY = 'gm_custom_repertoires';

export const storageService = {
  getAllMastery: (): Record<string, MasteryData> => {
    try {
      const data = localStorage.getItem(MASTERY_KEY);
      return data ? JSON.parse(data) : {};
    } catch (e) {
      console.error("Vault access failed", e);
      return {};
    }
  },

  getMastery: (id: string): MasteryData | null => {
    const vault = storageService.getAllMastery();
    return vault[id] || null;
  },

  saveSession: (id: string, missteps: number) => {
    const vault = storageService.getAllMastery();
    const existing = vault[id] || {
      id,
      successCount: 0,
      totalAttempts: 0,
      lastAttempt: Date.now(),
      strengthScore: 0,
      bestMissteps: null
    };

    const isPerfect = missteps === 0;
    const newTotalAttempts = existing.totalAttempts + 1;
    const newSuccessCount = existing.successCount + (isPerfect ? 1 : 0);
    
    // Accuracy for this session: 100% if 0 missteps, reduced by 25% per error
    const sessionAccuracy = Math.max(0, 100 - (missteps * 25));
    
    // Rolling strength score (Weighted towards recent performance)
    const newStrengthScore = existing.totalAttempts === 0 
      ? sessionAccuracy 
      : Math.round((existing.strengthScore * 0.7) + (sessionAccuracy * 0.3));

    const updated: MasteryData = {
      ...existing,
      totalAttempts: newTotalAttempts,
      successCount: newSuccessCount,
      lastAttempt: Date.now(),
      strengthScore: newStrengthScore,
      bestMissteps: existing.bestMissteps === null ? missteps : Math.min(existing.bestMissteps, missteps)
    };

    vault[id] = updated;
    localStorage.setItem(MASTERY_KEY, JSON.stringify(vault));
    return updated;
  },

  forgetProgress: (id: string) => {
    const vault = storageService.getAllMastery();
    delete vault[id];
    localStorage.setItem(MASTERY_KEY, JSON.stringify(vault));
  },

  saveCustomRepertoire: (rep: OpeningRepertoire) => {
    const reps = storageService.getCustomRepertoires();
    const existingIndex = reps.findIndex(r => r.name === rep.name);
    if (existingIndex > -1) {
      reps[existingIndex] = rep;
    } else {
      reps.push(rep);
    }
    localStorage.setItem(CUSTOM_REPERTOIRES_KEY, JSON.stringify(reps));
  },

  getCustomRepertoires: (): OpeningRepertoire[] => {
    try {
      const data = localStorage.getItem(CUSTOM_REPERTOIRES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Failed to load custom repertoires", e);
      return [];
    }
  },

  deleteCustomRepertoire: (id: string) => {
    let reps = storageService.getCustomRepertoires();
    reps = reps.filter(r => r.id !== id);
    localStorage.setItem(CUSTOM_REPERTOIRES_KEY, JSON.stringify(reps));
    storageService.forgetProgress(id);
  }
};
