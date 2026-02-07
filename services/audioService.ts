
/**
 * AudioService: A professional-grade singleton for chess sound effects.
 * Fetches real audio assets and decodes them using the Web Audio API.
 */

export type SoundEffect = 'MOVE' | 'CAPTURE' | 'ERROR' | 'SUCCESS' | 'COMPLETE';

class AudioService {
  private context: AudioContext | null = null;
  private buffers: Map<SoundEffect, AudioBuffer> = new Map();
  private isMuted: boolean = false;
  private isInitialized: boolean = false;
  private isLoading: boolean = false;

  private readonly SOUND_URLS: Record<SoundEffect, string> = {
    MOVE: 'https://raw.githubusercontent.com/ornicar/lila/master/public/static/sound/standard/Move.mp3',
    CAPTURE: 'https://raw.githubusercontent.com/ornicar/lila/master/public/static/sound/standard/Capture.mp3',
    ERROR: 'https://raw.githubusercontent.com/ornicar/lila/master/public/static/sound/standard/Error.mp3',
    SUCCESS: 'https://raw.githubusercontent.com/ornicar/lila/master/public/static/sound/standard/GenericNotify.mp3',
    COMPLETE: 'https://raw.githubusercontent.com/ornicar/lila/master/public/static/sound/standard/Victory.mp3',
  };

  /**
   * Initializes the AudioContext and preloads all sound assets.
   * Should be triggered by a user interaction.
   */
  public async initialize(): Promise<void> {
    if (this.isInitialized || this.isLoading) return;
    this.isLoading = true;

    try {
      this.context = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Load all buffers in parallel
      const loadPromises = Object.entries(this.SOUND_URLS).map(async ([key, url]) => {
        try {
          const response = await fetch(url);
          const arrayBuffer = await response.arrayBuffer();
          const audioBuffer = await this.context!.decodeAudioData(arrayBuffer);
          this.buffers.set(key as SoundEffect, audioBuffer);
        } catch (err) {
          console.warn(`AudioService: Failed to load sound [${key}]`, err);
        }
      });

      await Promise.all(loadPromises);

      if (this.context.state === 'suspended') {
        await this.context.resume();
      }

      this.isInitialized = true;
      console.log('AudioService: Initialized with', this.buffers.size, 'sounds.');
    } catch (err) {
      console.error('AudioService: Initialization failed', err);
    } finally {
      this.isLoading = false;
    }
  }

  public setMute(muted: boolean): void {
    this.isMuted = muted;
  }

  /**
   * Plays a sound effect using pre-cached buffers.
   */
  public async play(effect: SoundEffect): Promise<void> {
    if (this.isMuted) return;

    // Try to unlock context if it was initialized but stayed suspended
    if (this.context && this.context.state === 'suspended') {
      try { await this.context.resume(); } catch (e) {}
    }

    const buffer = this.buffers.get(effect);
    if (!buffer || !this.context) {
      // Fallback to simple synthesizer if buffer isn't ready
      this.playSynthesizedFallback(effect);
      return;
    }

    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.connect(this.context.destination);
    source.start(0);
  }

  /**
   * Minimal fallback to ensure some sound is always heard even if network fails.
   */
  private playSynthesizedFallback(type: SoundEffect): void {
    if (!this.context || this.context.state === 'suspended') return;

    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.connect(gain);
    gain.connect(this.context.destination);

    const now = this.context.currentTime;
    osc.type = 'triangle';

    if (type === 'ERROR') {
      osc.frequency.setValueAtTime(100, now);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else {
      osc.frequency.setValueAtTime(200, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    }
  }
}

export const audioService = new AudioService();
