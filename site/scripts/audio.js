// Tone is loaded only after a visitor explicitly enables sound.
let engine;
let enabled = false;
let busy = false;
let onStateChange = () => {};

async function createEngine() {
  const Tone = await import('tone');
  await Tone.start();
  const limiter = new Tone.Limiter(-5).toDestination();
  const master = new Tone.Gain(0).connect(limiter);
  const space = new Tone.Reverb({ decay: 5, preDelay: .06, wet: .42 }).connect(master);
  const echo = new Tone.FeedbackDelay({ delayTime: '8n.', feedback: .22, wet: .28 }).connect(space);
  const pad = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'fatsawtooth', count: 3, spread: 20 },
    envelope: { attack: 1.5, decay: 1, sustain: .65, release: 2.8 },
    volume: -23,
  }).connect(space);
  const sparkle = new Tone.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: .03, decay: .7, sustain: 0, release: 1 }, volume: -27 }).connect(echo);
  const bass = new Tone.Synth({ oscillator: { type: 'sine' }, envelope: { attack: .2, decay: .8, sustain: .45, release: 1.6 }, volume: -22 }).connect(master);
  const pulse = new Tone.MembraneSynth({ pitchDecay: .04, octaves: 3, envelope: { attack: .006, decay: .6, sustain: 0, release: .2 }, volume: -29 }).connect(space);
  const click = new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'sine' }, envelope: { attack: .005, decay: .12, sustain: 0, release: .14 }, volume: -22 }).connect(master);
  const chords = [
    { pad: ['A3', 'C4', 'E4', 'B4'], bass: 'A2', arp: ['A4', 'E5', 'B4', 'C5'] },
    { pad: ['F3', 'A3', 'C4', 'G4'], bass: 'F2', arp: ['A4', 'C5', 'G4', 'C5'] },
    { pad: ['C3', 'E3', 'G3', 'D4'], bass: 'C2', arp: ['G4', 'E5', 'D5', 'E5'] },
    { pad: ['G3', 'B3', 'D4', 'A4'], bass: 'G2', arp: ['B4', 'D5', 'A4', 'D5'] },
  ];
  const transport = Tone.getTransport();
  transport.bpm.value = 72;
  let step = 0;
  const loop = new Tone.Loop((time) => {
    const chord = chords[Math.floor(step / 8) % chords.length];
    const beat = step % 8;
    if (beat === 0) {
      pad.triggerAttackRelease(chord.pad, '1m', time, .55);
      bass.triggerAttackRelease(chord.bass, '1m', time, .6);
    }
    if (beat % 4 === 0) pulse.triggerAttackRelease('C2', '8n', time, .45);
    // The sparse repeating notes leave room for a slow, cinematic soundscape.
    if ([0, 2, 3, 6].includes(beat)) sparkle.triggerAttackRelease(chord.arp[[0, 0, 1, 2, 0, 0, 3, 0][beat]], '8n', time, .45);
    if (beat % 2 === 0) {
      Tone.getDraw().schedule(() => {
        if (enabled && !document.hidden) window.dispatchEvent(new CustomEvent('echo:music-beat', { detail: { beat: beat / 2 } }));
      }, time);
    }
    step = (step + 1) % 32;
  }, '8n').start(0);
  await space.ready;
  return { Tone, transport, master, click, loop };
}

function updateControls() {
  document.querySelectorAll('[data-sound-control]').forEach((button) => {
    button.disabled = busy;
    button.textContent = busy ? 'SOUND ...' : enabled ? 'SOUND ON' : 'SOUND OFF';
    button.setAttribute('aria-pressed', String(enabled));
    button.setAttribute('aria-label', enabled ? '关闭背景音乐和音效' : '开启背景音乐和音效');
  });
  onStateChange(enabled);
}
function uiNote(note = 'E5', velocity = .45) {
  if (!enabled || !engine || document.hidden) return;
  engine.click.triggerAttackRelease(note, '16n', undefined, velocity);
}
export function playSignal(index) {
  uiNote(['C5', 'E5', 'G5', 'B5', 'C6'][Math.max(0, Math.min(4, index - 1))], .58);
}
export function setupSound(onChange, onError) {
  onStateChange = onChange;
  updateControls();
  document.querySelectorAll('[data-sound-control]').forEach((button) => button.addEventListener('click', async () => {
    if (busy) return;
    if (enabled) {
      enabled = false;
      engine.master.gain.rampTo(0, .16);
      engine.transport.pause();
      updateControls();
      return;
    }
    busy = true; updateControls();
    try {
      if (!engine) engine = await createEngine();
      else await engine.Tone.start();
      enabled = true;
      engine.master.gain.rampTo(.7, 1.5);
      if (!document.hidden) engine.transport.start();
      uiNote('C5', .65);
    } catch (error) {
      console.warn('Audio unavailable', error);
      onError();
    } finally {
      busy = false; updateControls();
    }
  }));
  document.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || button.disabled || button.matches('[data-sound-control], #collect-button')) return;
    uiNote();
  });
  document.addEventListener('visibilitychange', () => {
    if (!enabled || !engine) return;
    if (document.hidden) {
      engine.master.gain.rampTo(0, .15);
      engine.transport.pause();
    } else {
      engine.master.gain.rampTo(.7, 1);
      engine.transport.start();
    }
  });
}
