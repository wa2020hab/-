/**
 * Lightweight, beautiful Audio Synthesizer for UI Interactive Sounds
 * Utilizing Web Audio API to prevent heavy external audio assets
 */

export function playMenuClickSound() {
  try {
    const settingsStr = localStorage.getItem('huda_settings');
    if (settingsStr) {
      const settings = JSON.parse(settingsStr);
      if (settings.isSoundEnabled === false) {
        return; // Muted by user setting
      }
    }
    
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    // Resume context if suspended
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    // Elegant soft crisp click beep
    osc.type = 'sine';
    const now = ctx.currentTime;
    
    // Start at a higher pitch and quickly ramp down (like a crisp tap/click)
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(350, now + 0.05);
    
    gain.gain.setValueAtTime(0.06, now); // Gentle, professional
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05); // Clean decay
    
    osc.start(now);
    osc.stop(now + 0.05);
  } catch (err) {
    // Fail silently to avoid breaking UI on unsupported/blocked audio environments
    console.debug('Audio click failed', err);
  }
}

export function playTransitionSound() {
  try {
    const settingsStr = localStorage.getItem('huda_settings');
    if (settingsStr) {
      const settings = JSON.parse(settingsStr);
      if (settings.isSoundEnabled === false) {
        return; // Muted by user setting
      }
    }
    
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    // Page sweep/transition: smooth cozy sine wave sliding gracefully
    osc.type = 'sine';
    const now = ctx.currentTime;
    
    // Soft frequency glide upwards
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.12);
    
    gain.gain.setValueAtTime(0.03, now); // Very quiet and ambient
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    
    osc.start(now);
    osc.stop(now + 0.12);
  } catch (err) {
    console.debug('Audio transition failed', err);
  }
}
