"use client";

import { Canvas } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { useGLTF } from "@react-three/drei";
import { GameScene } from "@/game/components/GameScene";
import { GameOverlays } from "@/game/components/GameOverlays";
import { CAR_OPTIONS, CHECKPOINT_SPACING, TOTAL_CHECKPOINTS } from "@/game/config";
import { useControls } from "@/game/hooks/useControls";
import { useEngineAudio } from "@/game/hooks/useEngineAudio";
import type { GameStep, Telemetry } from "@/game/types";

CAR_OPTIONS.forEach((car) => useGLTF.preload(car.modelUrl));

export default function Page() {
  const [step, setStep] = useState<GameStep>("home");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(0);
  const [lap, setLap] = useState(1);
  const [checkpoint, setCheckpoint] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [bestTime, setBestTime] = useState<number | null>(null);

  const raceRef = useRef({ checkpointsPassed: 0, running: false, startMs: 0 });

  const selectedCar = CAR_OPTIONS[selectedIndex];
  const { initAudio, updateAudio } = useEngineAudio();
  const { controls, setControl, resetControls } = useControls(initAudio);

  useEffect(() => {
    const onPointer = () => initAudio();
    window.addEventListener("pointerdown", onPointer, { once: true });
    return () => window.removeEventListener("pointerdown", onPointer);
  }, [initAudio]);

  useEffect(() => {
    if (step !== "play" || paused) return;
    const id = window.setInterval(() => {
      if (!raceRef.current.running) return;
      setElapsed(performance.now() - raceRef.current.startMs);
    }, 33);
    return () => window.clearInterval(id);
  }, [step, paused]);

  useEffect(() => {
    updateAudio(step === "play" && !paused, speed, controls.up, controls.down);
  }, [controls.down, controls.up, paused, speed, step, updateAudio]);

  const resetRace = () => {
    raceRef.current.checkpointsPassed = 0;
    raceRef.current.running = true;
    raceRef.current.startMs = performance.now();
    setLap(1);
    setCheckpoint(0);
    setElapsed(0);
    resetControls();
  };

  const onTelemetry = (data: Telemetry) => {
    setSpeed(data.speed);
    if (step !== "play" || paused || !data.movingForward) return;
    const progress = Math.max(0, -data.z);
    const expected = (raceRef.current.checkpointsPassed + 1) * CHECKPOINT_SPACING;
    if (progress >= expected) {
      raceRef.current.checkpointsPassed += 1;
      const cpInLap = raceRef.current.checkpointsPassed % TOTAL_CHECKPOINTS;
      setCheckpoint(cpInLap);
      if (cpInLap === 0) {
        const lapMs = performance.now() - raceRef.current.startMs;
        setBestTime((prev) => (prev === null ? lapMs : Math.min(prev, lapMs)));
        setLap((prev) => prev + 1);
        raceRef.current.startMs = performance.now();
        setElapsed(0);
      }
    }
  };

  return (
    <main className="relative h-screen w-full overflow-hidden text-white">
      <Canvas shadows camera={{ fov: 52, position: [0, 3, 10] }} gl={{ antialias: true }} dpr={[1, 1.5]}>
        <fog attach="fog" args={["#c6d6ff", 45, 190]} />
        <GameScene step={step} paused={paused} selectedCar={selectedCar} controls={controls} onTelemetry={onTelemetry} />
      </Canvas>
      <GameOverlays
        step={step}
        selectedCar={selectedCar}
        selectedIndex={selectedIndex}
        totalCars={CAR_OPTIONS.length}
        speed={speed}
        lap={lap}
        checkpoint={checkpoint}
        totalCheckpoints={TOTAL_CHECKPOINTS}
        elapsed={elapsed}
        bestTime={bestTime}
        paused={paused}
        onSelectCar={setSelectedIndex}
        onGoHome={() => {
          setPaused(false);
          raceRef.current.running = false;
          resetControls();
          setStep("home");
        }}
        onGoSelect={() => setStep("select")}
        onStartPlay={() => {
          setPaused(false);
          resetRace();
          setStep("play");
        }}
        onPause={() => setPaused(true)}
        onResume={() => setPaused(false)}
        onSetControl={setControl}
      />
    </main>
  );
}
