export function createAudio() {
  let context, volume, motor;
  let enabled = false,
    scanning = false;

  function connectMotor() {
    if (!enabled || !scanning || !context) return;
    const voice = context.createOscillator();
    const level = context.createGain();
    const now = context.currentTime;
    voice.type = 'sine';
    voice.frequency.value = 93;
    level.gain.setValueAtTime(0.0001, now);
    level.gain.exponentialRampToValueAtTime(0.045, now + 0.18);
    voice.connect(level).connect(volume);
    voice.start();
    motor = { voice, level };
  }

  function disconnectMotor() {
    if (!motor) return;
    const now = context.currentTime;
    if (motor.level.gain.cancelAndHoldAtTime) motor.level.gain.cancelAndHoldAtTime(now);
    else {
      const level = Math.max(0.0001, motor.level.gain.value);
      motor.level.gain.cancelScheduledValues(now);
      motor.level.gain.setValueAtTime(level, now);
    }
    motor.level.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    motor.voice.stop(now + 0.17);
    motor = null;
  }

  function cue(pitches = [448, 620]) {
    if (!enabled || context?.state !== 'running') return;
    pitches.forEach((pitch, i) => {
      const start = context.currentTime + i * 0.065;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = pitch;
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(0.22, start + 0.015);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + 0.19);
      oscillator.connect(envelope).connect(volume);
      oscillator.start(start);
      oscillator.stop(start + 0.2);
    });
  }

  return {
    cue,
    async toggle() {
      if (enabled) {
        disconnectMotor();
        enabled = false;
        volume.gain.setValueAtTime(0, context.currentTime);
        return false;
      }
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return false;
      if (!context) {
        context = new Audio();
        volume = context.createGain();
        volume.connect(context.destination);
      }
      await context.resume();
      if (context.state !== 'running') return false;
      volume.gain.setValueAtTime(0.34, context.currentTime);
      enabled = true;
      cue([392, 587, 784]);
      connectMotor();
      return true;
    },
    scan(active) {
      scanning = active;
      if (active && !motor) connectMotor();
      else if (!active) disconnectMotor();
    },
  };
}
