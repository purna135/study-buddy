// Professional sound utility for Pomodoro notifications
type NotificationType = 'session-complete' | 'break-complete' | 'cycle-complete';

// Create a beautiful chime note with harmonics
const createChimeNote = (
  audioContext: AudioContext,
  frequency: number,
  startTime: number,
  duration: number,
  volume: number = 0.15
) => {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  const filterNode = audioContext.createBiquadFilter();
  
  // Connect: oscillator → filter → gain → destination
  oscillator.connect(filterNode);
  filterNode.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  // Configure oscillator for warm, bell-like sound
  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;
  
  // Add subtle frequency modulation for richness
  const modulator = audioContext.createOscillator();
  const modulatorGain = audioContext.createGain();
  modulator.connect(modulatorGain);
  modulatorGain.connect(oscillator.frequency);
  
  modulator.frequency.value = 4; // Gentle vibrato
  modulatorGain.gain.value = 8; // Subtle modulation depth
  modulator.start(startTime);
  modulator.stop(startTime + duration);
  
  // Low-pass filter for warmth
  filterNode.type = 'lowpass';
  filterNode.frequency.value = frequency * 2;
  filterNode.Q.value = 1;
  
  // Natural volume envelope (like a real bell)
  gainNode.gain.setValueAtTime(0, startTime);
  gainNode.gain.linearRampToValueAtTime(volume, startTime + 0.01); // Quick attack
  gainNode.gain.exponentialRampToValueAtTime(volume * 0.6, startTime + 0.1); // Initial decay
  gainNode.gain.exponentialRampToValueAtTime(volume * 0.3, startTime + duration * 0.3); // Sustain
  gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration); // Natural decay
  
  oscillator.start(startTime);
  oscillator.stop(startTime + duration);
  
  return { oscillator, gainNode };
};

// Beautiful harmonic progression for session completion
const playSessionCompleteSound = (audioContext: AudioContext) => {
  const baseTime = audioContext.currentTime;
  
  // Gentle ascending chime - C major chord progression (hopeful/accomplished)
  createChimeNote(audioContext, 523.25, baseTime, 1.2, 0.12);        // C5 - root
  createChimeNote(audioContext, 783.99, baseTime + 0.15, 1.0, 0.10); // G5 - fifth
  createChimeNote(audioContext, 659.25, baseTime + 0.3, 0.8, 0.08);  // E5 - third
  createChimeNote(audioContext, 1046.50, baseTime + 0.5, 1.5, 0.06); // C6 - octave
};

// Gentle descending melody for break completion
const playBreakCompleteSound = (audioContext: AudioContext) => {
  const baseTime = audioContext.currentTime;
  
  // Soft descending melody - peaceful and calming (rest/relax)
  createChimeNote(audioContext, 659.25, baseTime, 0.6, 0.10);      // E5
  createChimeNote(audioContext, 587.33, baseTime + 0.2, 0.6, 0.10); // D5
  createChimeNote(audioContext, 523.25, baseTime + 0.4, 1.0, 0.12); // C5
};

// Celebration sound for completing full cycle
const playCycleCompleteSound = (audioContext: AudioContext) => {
  const baseTime = audioContext.currentTime;
  
  // Triumphant ascending arpeggio (achievement unlocked!)
  const notes = [
    { freq: 523.25, time: 0.0, duration: 0.4 },   // C5
    { freq: 659.25, time: 0.1, duration: 0.4 },   // E5
    { freq: 783.99, time: 0.2, duration: 0.4 },   // G5
    { freq: 1046.50, time: 0.3, duration: 0.6 },  // C6
    { freq: 1318.51, time: 0.45, duration: 0.8 }, // E6 - celebration peak
  ];
  
  notes.forEach(note => {
    createChimeNote(audioContext, note.freq, baseTime + note.time, note.duration, 0.08);
  });
  
  // Add harmonic resonance for richness
  setTimeout(() => {
    createChimeNote(audioContext, 523.25, audioContext.currentTime, 1.5, 0.04); // Sustained root
  }, 300);
};

// Main notification function with different sound types
export const playNotificationSound = (type: NotificationType = 'session-complete') => {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Resume audio context if suspended (browser requirement)
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }
    
    switch (type) {
      case 'session-complete':
        playSessionCompleteSound(audioContext);
        break;
      case 'break-complete':
        playBreakCompleteSound(audioContext);
        break;
      case 'cycle-complete':
        playCycleCompleteSound(audioContext);
        break;
    }
    
  } catch (error) {
    console.log('Could not play enhanced sound:', error);
    // Enhanced fallback with better sound
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      createChimeNote(audioContext, 800, audioContext.currentTime, 0.8, 0.15);
    } catch (fallbackError) {
      console.log('Could not play any sound:', fallbackError);
    }
  }
};

// Convenience functions for different notification types
export const playSessionComplete = () => playNotificationSound('session-complete');
export const playBreakComplete = () => playNotificationSound('break-complete');
export const playCycleComplete = () => playNotificationSound('cycle-complete');