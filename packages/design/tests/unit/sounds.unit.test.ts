import type { sounds as Sounds } from '../../src/sound/sounds';

class FakeParam {
  setValueAtTime = vi.fn();
  exponentialRampToValueAtTime = vi.fn();
}

function node() {
  return {
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    gain: new FakeParam(),
    frequency: new FakeParam(),
    Q: new FakeParam(),
    type: '',
    buffer: null as unknown,
    loop: false,
  };
}

const created = { contexts: 0, oscillators: 0, noises: 0 };

class FakeAudioContext {
  state = 'running';
  currentTime = 10;
  sampleRate = 8000;
  destination = {};
  constructor() {
    created.contexts++;
  }
  resume = vi.fn();
  createBuffer = (_channels: number, length: number) => ({
    getChannelData: () => new Float32Array(length),
  });
  createBufferSource = () => {
    created.noises++;
    return node();
  };
  createBiquadFilter = () => node();
  createGain = () => node();
  createOscillator = () => {
    created.oscillators++;
    return node();
  };
}

async function load(): Promise<typeof Sounds> {
  vi.resetModules();
  return (await import('../../src/sound/sounds')).sounds;
}

function reduceMotion(reduce: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({ matches: reduce, media: query })),
  );
}

describe('sounds', () => {
  beforeEach(() => {
    created.contexts = 0;
    created.oscillators = 0;
    created.noises = 0;
    vi.stubGlobal('AudioContext', FakeAudioContext);
    reduceMotion(false);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('stays silent until the visitor clicks or presses a key', async () => {
    const sounds = await load();

    sounds.play('stamp');

    expect(created.contexts).toBe(0);
  });

  it('plays after a first gesture, on one shared audio context', async () => {
    const sounds = await load();
    window.dispatchEvent(new Event('pointerdown'));

    sounds.play('stamp');
    sounds.play('hover');

    expect(created.contexts).toBe(1);
    expect(created.oscillators).toBe(1);
    expect(created.noises).toBe(2);
  });

  it('rubs the cord three times for the string sound', async () => {
    const sounds = await load();
    window.dispatchEvent(new Event('keydown'));

    sounds.play('string', 300);

    expect(created.noises).toBe(3);
  });

  it('plays nothing when muted', async () => {
    const sounds = await load();
    window.dispatchEvent(new Event('pointerdown'));
    sounds.muted = true;

    sounds.play('refused');

    expect(created.contexts).toBe(0);
  });

  it('plays nothing for visitors who ask for less motion', async () => {
    reduceMotion(true);
    const sounds = await load();
    window.dispatchEvent(new Event('pointerdown'));

    sounds.play('refused');

    expect(created.contexts).toBe(0);
  });

  it('plays nothing where the browser has no Web Audio', async () => {
    vi.stubGlobal('AudioContext', undefined);
    const sounds = await load();
    window.dispatchEvent(new Event('pointerdown'));

    expect(() => sounds.play('hover')).not.toThrow();
  });
});
