import { useCallback, useEffect, useRef } from "react";

type EngineNodes = {
  ctx: AudioContext;
  engineOsc: OscillatorNode;
  engineGain: GainNode;
  brakeOsc: OscillatorNode;
  brakeGain: GainNode;
};

export function useEngineAudio() {
  const nodesRef = useRef<EngineNodes | null>(null);

  const initAudio = useCallback(() => {
    if (nodesRef.current) return;
    const ctx = new AudioContext();
    const engineOsc = ctx.createOscillator();
    const engineGain = ctx.createGain();
    const brakeOsc = ctx.createOscillator();
    const brakeGain = ctx.createGain();

    engineOsc.type = "sawtooth";
    engineOsc.frequency.value = 75;
    engineGain.gain.value = 0;
    brakeOsc.type = "square";
    brakeOsc.frequency.value = 44;
    brakeGain.gain.value = 0;

    engineOsc.connect(engineGain);
    brakeOsc.connect(brakeGain);
    engineGain.connect(ctx.destination);
    brakeGain.connect(ctx.destination);
    engineOsc.start();
    brakeOsc.start();
    nodesRef.current = { ctx, engineOsc, engineGain, brakeOsc, brakeGain };
  }, []);

  const updateAudio = useCallback((active: boolean, speed: number, accelerating: boolean, braking: boolean) => {
    const nodes = nodesRef.current;
    if (!nodes) return;
    const now = nodes.ctx.currentTime;
    if (!active) {
      nodes.engineGain.gain.setTargetAtTime(0, now, 0.08);
      nodes.brakeGain.gain.setTargetAtTime(0, now, 0.05);
      return;
    }

    const throttleFactor = accelerating ? 1 : 0.45;
    const freq = 70 + speed * 4.1 * throttleFactor;
    const engineVolume = 0.02 + speed / 3000;
    const brakeVolume = braking ? Math.min(0.12, speed / 220) : 0;

    nodes.engineOsc.frequency.setTargetAtTime(freq, now, 0.06);
    nodes.engineGain.gain.setTargetAtTime(engineVolume, now, 0.07);
    nodes.brakeGain.gain.setTargetAtTime(brakeVolume, now, 0.04);
  }, []);

  useEffect(() => {
    return () => {
      const nodes = nodesRef.current;
      if (!nodes) return;
      nodes.engineOsc.stop();
      nodes.brakeOsc.stop();
      nodes.ctx.close().catch(() => null);
    };
  }, []);

  return { initAudio, updateAudio };
}
