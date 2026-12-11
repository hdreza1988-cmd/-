function encodeMonoWav(samples: Float32Array, sampleRate = 22050): Uint8Array {
  const dataLen = samples.length * 2;
  const buf = new ArrayBuffer(44 + dataLen);
  const view = new DataView(buf);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataLen, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataLen, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  return new Uint8Array(buf);
}

function synthSweep(
  duration: number,
  startFreq: number,
  endFreq: number,
  noiseMix = 0.25,
  sampleRate = 22050
): Uint8Array {
  const len = Math.floor(duration * sampleRate);
  const samples = new Float32Array(len);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / len;
    const freq = startFreq + (endFreq - startFreq) * t;
    phase += (2 * Math.PI * freq) / sampleRate;
    const env = Math.pow(1 - t, 1.7);
    const tone = Math.sin(phase) * (1 - noiseMix);
    const noise = (Math.random() * 2 - 1) * noiseMix;
    samples[i] = (tone + noise) * env * 0.65;
  }
  return encodeMonoWav(samples, sampleRate);
}

export function buildGodotAudioAssets(): Record<string, Uint8Array> {
  return {
    'assets/audio/gunshot.wav': synthSweep(0.09, 260, 55, 0.52),
    'assets/audio/reload.wav': synthSweep(0.18, 440, 880, 0.08),
    'assets/audio/hit.wav': synthSweep(0.11, 310, 75, 0.2),
    'assets/audio/enemy_death.wav': synthSweep(0.16, 195, 48, 0.35),
    'assets/audio/explosion.wav': synthSweep(0.28, 125, 28, 0.72),
    'assets/audio/pickup.wav': synthSweep(0.18, 520, 940, 0.04),
    'assets/audio/treasure.wav': synthSweep(0.3, 523, 1318, 0.05),
    'assets/audio/wave_up.wav': synthSweep(0.22, 340, 680, 0.06),
  };
}
