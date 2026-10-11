let el: HTMLAudioElement | null = null;
let ctx: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let failed = false;

const resume = () => {
  if (ctx?.state === "suspended") ctx.resume().catch(() => {});
};

export function registerAudio(audio: HTMLAudioElement | null) {
  if (el === audio) return;
  el?.removeEventListener("play", resume);
  el = audio;
  el?.addEventListener("play", resume);
}

export function getAnalyser(): AnalyserNode | null {
  if (analyser) {
    resume();
    return analyser;
  }
  if (failed || !el || typeof window === "undefined") return null;
  const Ctor = window.AudioContext;
  if (!Ctor) return null;
  try {
    ctx = new Ctor();
    const source = ctx.createMediaElementSource(el);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.8;
    source.connect(analyser);
    analyser.connect(ctx.destination);
    resume();
  } catch {
    failed = true;
    analyser = null;
  }
  return analyser;
}
