"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Sky } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Group } from "three";
import * as THREE from "three";

type GameStep = "home" | "select" | "play";
type ControlKey = "up" | "down" | "left" | "right";

type CarConfig = {
  name: string;
  color: string;
  maxSpeed: number;
  accel: number;
  turnRate: number;
};

const CAR_OPTIONS: CarConfig[] = [
  { name: "Falcon GT", color: "#f43f5e", maxSpeed: 27, accel: 18, turnRate: 1.7 },
  { name: "Storm XR", color: "#06b6d4", maxSpeed: 32, accel: 16, turnRate: 1.55 },
  { name: "Terra V12", color: "#f59e0b", maxSpeed: 24, accel: 20, turnRate: 1.85 },
];

function CarModel({ config }: { config: CarConfig }) {
  return (
    <group>
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.5, 3.2]} />
        <meshStandardMaterial color={config.color} metalness={0.82} roughness={0.23} />
      </mesh>
      <mesh position={[0, 1, -0.15]} castShadow>
        <boxGeometry args={[1.25, 0.42, 1.55]} />
        <meshStandardMaterial color="#cde9ff" metalness={0.2} roughness={0.08} />
      </mesh>
      {[
        [-0.9, 0.35, 1.1],
        [0.9, 0.35, 1.1],
        [-0.9, 0.35, -1.1],
        [0.9, 0.35, -1.1],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos as [number, number, number]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.35, 0.35, 0.35, 16]} />
          <meshStandardMaterial color="#121212" roughness={0.9} metalness={0.05} />
        </mesh>
      ))}
    </group>
  );
}

function WorldScene({
  step,
  paused,
  selectedCar,
  controls,
  onSpeed,
}: {
  step: GameStep;
  paused: boolean;
  selectedCar: CarConfig;
  controls: Record<ControlKey, boolean>;
  onSpeed: (value: number) => void;
}) {
  const { camera } = useThree();
  const carRef = useRef<Group>(null);
  const sim = useRef({ x: 0, z: 12, heading: Math.PI, speed: 0 });
  const trees = useMemo(() => {
    const rows: { x: number; z: number; h: number }[] = [];
    for (let i = -60; i <= 80; i += 8) {
      rows.push({ x: -9.5 + ((i % 3) - 1) * 0.65, z: i, h: 1.8 + ((i + 60) % 4) * 0.25 });
      rows.push({ x: 9.5 + ((i % 4) - 2) * 0.55, z: i + 2, h: 1.9 + ((i + 65) % 5) * 0.2 });
    }
    return rows;
  }, []);

  useFrame((_, delta) => {
    if (!carRef.current) return;

    if (step === "play" && !paused) {
      const accel = controls.up ? selectedCar.accel : controls.down ? -selectedCar.accel * 0.8 : 0;
      sim.current.speed += accel * delta;
      sim.current.speed *= controls.up || controls.down ? 0.992 : 0.96;
      sim.current.speed = THREE.MathUtils.clamp(sim.current.speed, -selectedCar.maxSpeed * 0.45, selectedCar.maxSpeed);

      if (Math.abs(sim.current.speed) > 0.2) {
        const steer = (controls.left ? 1 : 0) - (controls.right ? 1 : 0);
        sim.current.heading += steer * selectedCar.turnRate * delta * (sim.current.speed / selectedCar.maxSpeed);
      }

      sim.current.x += Math.sin(sim.current.heading) * sim.current.speed * delta;
      sim.current.z += Math.cos(sim.current.heading) * sim.current.speed * delta;
      sim.current.x = THREE.MathUtils.clamp(sim.current.x, -4, 4);

      onSpeed(Math.abs(sim.current.speed));
    } else if (step !== "play") {
      sim.current.heading = THREE.MathUtils.lerp(sim.current.heading, Math.PI, 0.08);
      sim.current.speed = 0;
      sim.current.x = THREE.MathUtils.lerp(sim.current.x, 0, 0.08);
      sim.current.z = THREE.MathUtils.lerp(sim.current.z, 12, 0.08);
      onSpeed(0);
    }

    carRef.current.position.set(sim.current.x, 0, sim.current.z);
    carRef.current.rotation.y = sim.current.heading;

    if (step === "home") {
      camera.position.lerp(new THREE.Vector3(-8, 5, 18), 0.04);
      camera.lookAt(0, 0.8, 11);
    } else if (step === "select") {
      camera.position.lerp(new THREE.Vector3(0, 2.8, 8.4), 0.08);
      camera.lookAt(0, 0.8, 11.5);
    } else {
      const desired = new THREE.Vector3(
        sim.current.x - Math.sin(sim.current.heading) * 5.6,
        3.2,
        sim.current.z - Math.cos(sim.current.heading) * 5.6,
      );
      camera.position.lerp(desired, 0.08);
      camera.lookAt(sim.current.x, 1, sim.current.z + 2);
    }
  });

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight castShadow position={[16, 22, 6]} intensity={1.3} shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <Sky sunPosition={[120, 24, 40]} turbidity={8} rayleigh={1} />
      <Environment preset="sunset" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[320, 320]} />
        <meshStandardMaterial color="#3f8f46" roughness={0.95} metalness={0.02} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 10]} receiveShadow>
        <planeGeometry args={[8, 260]} />
        <meshStandardMaterial color="#3f3f46" roughness={0.67} metalness={0.15} />
      </mesh>

      {Array.from({ length: 65 }).map((_, index) => (
        <mesh key={index} position={[0, 0.03, -115 + index * 4]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.2, 2]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
      ))}

      {trees.map((tree, index) => (
        <group key={index} position={[tree.x, 0, tree.z]}>
          <mesh castShadow position={[0, tree.h * 0.35, 0]}>
            <cylinderGeometry args={[0.18, 0.24, tree.h * 0.7, 8]} />
            <meshStandardMaterial color="#7c4a2d" roughness={1} />
          </mesh>
          <mesh castShadow position={[0, tree.h * 0.95, 0]}>
            <coneGeometry args={[0.9, tree.h, 10]} />
            <meshStandardMaterial color="#1f7a36" roughness={0.88} />
          </mesh>
        </group>
      ))}

      <group ref={carRef}>
        <CarModel config={selectedCar} />
      </group>
    </>
  );
}

export default function Page() {
  const [step, setStep] = useState<GameStep>("home");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(0);
  const [controls, setControls] = useState<Record<ControlKey, boolean>>({
    up: false,
    down: false,
    left: false,
    right: false,
  });

  const selectedCar = CAR_OPTIONS[selectedIndex];

  useEffect(() => {
    const keyMap: Record<string, ControlKey> = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right",
    };

    const onDown = (event: KeyboardEvent) => {
      const key = keyMap[event.key];
      if (!key) return;
      event.preventDefault();
      setControls((prev) => ({ ...prev, [key]: true }));
    };

    const onUp = (event: KeyboardEvent) => {
      const key = keyMap[event.key];
      if (!key) return;
      event.preventDefault();
      setControls((prev) => ({ ...prev, [key]: false }));
    };

    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, []);

  const setControl = (key: ControlKey, pressed: boolean) => {
    setControls((prev) => ({ ...prev, [key]: pressed }));
  };

  return (
    <main className="relative h-screen w-full overflow-hidden text-white">
      <Canvas shadows camera={{ fov: 52, position: [0, 3, 10] }} gl={{ antialias: true }}>
        <fog attach="fog" args={["#c6d6ff", 45, 190]} />
        <WorldScene step={step} paused={paused} selectedCar={selectedCar} controls={controls} onSpeed={setSpeed} />
      </Canvas>

      {step === "home" && (
        <section className="absolute inset-0 flex flex-col items-center justify-center bg-black/15 text-center backdrop-blur-[1px]">
          <h1 className="text-6xl font-extrabold tracking-wide drop-shadow-lg">Road Legends 3D</h1>
          <p className="mt-4 max-w-xl text-lg text-slate-100">Drive through a scenic road, pick your car, and hit top speed.</p>
          <button className="mt-8 rounded-full bg-blue-500 px-10 py-3 text-lg font-semibold transition hover:bg-blue-400" onClick={() => setStep("select")}>
            Continue
          </button>
        </section>
      )}

      {step === "select" && (
        <section className="absolute inset-0 flex flex-col items-center justify-center bg-black/25">
          <h2 className="text-4xl font-bold">Choose Your Car</h2>
          <p className="mt-2 text-lg text-slate-100">{selectedCar.name}</p>
          <p className="mt-1 text-sm text-slate-200">Top Speed: {selectedCar.maxSpeed} | Handling: {(selectedCar.turnRate * 10).toFixed(0)}</p>

          <div className="mt-8 flex items-center gap-4">
            <button className="rounded-full bg-white/20 px-5 py-3 text-2xl font-semibold hover:bg-white/30" onClick={() => setSelectedIndex((prev) => (prev - 1 + CAR_OPTIONS.length) % CAR_OPTIONS.length)}>
              ←
            </button>
            <button className="rounded-full bg-white/20 px-5 py-3 text-2xl font-semibold hover:bg-white/30" onClick={() => setSelectedIndex((prev) => (prev + 1) % CAR_OPTIONS.length)}>
              →
            </button>
          </div>

          <div className="mt-8 flex gap-4">
            <button className="rounded-full bg-slate-700/80 px-8 py-3 font-semibold hover:bg-slate-600/80" onClick={() => setStep("home")}>
              Home
            </button>
            <button
              className="rounded-full bg-emerald-500 px-8 py-3 font-semibold hover:bg-emerald-400"
              onClick={() => {
                setPaused(false);
                setStep("play");
              }}
            >
              Continue
            </button>
          </div>
        </section>
      )}

      {step === "play" && (
        <>
          <div className="absolute left-5 top-5 rounded-xl bg-black/40 px-4 py-2 text-sm">
            <p>{selectedCar.name}</p>
            <p>{Math.round(speed)} km/h</p>
          </div>

          <button className="absolute right-5 top-5 rounded-lg bg-black/50 px-4 py-2 hover:bg-black/65" onClick={() => setPaused(true)}>
            Pause
          </button>

          <div className="absolute bottom-8 left-1/2 grid -translate-x-1/2 grid-cols-3 gap-3">
            <button
              className="col-start-2 rounded-lg bg-black/45 px-5 py-3 text-xl hover:bg-black/60"
              onPointerDown={() => setControl("up", true)}
              onPointerUp={() => setControl("up", false)}
              onPointerLeave={() => setControl("up", false)}
            >
              ↑
            </button>
            <button
              className="rounded-lg bg-black/45 px-5 py-3 text-xl hover:bg-black/60"
              onPointerDown={() => setControl("left", true)}
              onPointerUp={() => setControl("left", false)}
              onPointerLeave={() => setControl("left", false)}
            >
              ←
            </button>
            <button
              className="rounded-lg bg-black/45 px-5 py-3 text-xl hover:bg-black/60"
              onPointerDown={() => setControl("down", true)}
              onPointerUp={() => setControl("down", false)}
              onPointerLeave={() => setControl("down", false)}
            >
              ↓
            </button>
            <button
              className="rounded-lg bg-black/45 px-5 py-3 text-xl hover:bg-black/60"
              onPointerDown={() => setControl("right", true)}
              onPointerUp={() => setControl("right", false)}
              onPointerLeave={() => setControl("right", false)}
            >
              →
            </button>
          </div>

          {paused && (
            <section className="absolute inset-0 flex flex-col items-center justify-center bg-black/55">
              <h3 className="text-4xl font-bold">Paused</h3>
              <div className="mt-6 flex gap-4">
                <button className="rounded-full bg-blue-500 px-8 py-3 font-semibold hover:bg-blue-400" onClick={() => setPaused(false)}>
                  Resume
                </button>
                <button
                  className="rounded-full bg-slate-700 px-8 py-3 font-semibold hover:bg-slate-600"
                  onClick={() => {
                    setPaused(false);
                    setStep("home");
                  }}
                >
                  Home
                </button>
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}
