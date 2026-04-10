import { useFrame, useThree } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";
import type { Group } from "three";
import { CarModel } from "./CarModel";
import { WorldEnvironment } from "./WorldEnvironment";
import type { CarConfig, ControlsState, GameStep, Telemetry } from "../types";

type Props = {
  step: GameStep;
  paused: boolean;
  selectedCar: CarConfig;
  controls: ControlsState;
  onTelemetry: (data: Telemetry) => void;
};

export function GameScene({ step, paused, selectedCar, controls, onTelemetry }: Props) {
  const { camera } = useThree();
  const carRef = useRef<Group>(null);
  const sim = useRef({ x: 0, z: 12, heading: 0, speed: 0 });
  const [worldCenterZ, setWorldCenterZ] = useState(12);
  const centerRef = useRef(12);

  useFrame((_, delta) => {
    if (!carRef.current) return;
    const dt = Math.min(delta, 1 / 30);

    if (step === "play" && !paused) {
      const throttle = controls.up ? 1 : 0;
      const brake = controls.down ? 1 : 0;
      const accelForce = throttle * selectedCar.accel - brake * selectedCar.brakePower;
      sim.current.speed += accelForce * dt;
      sim.current.speed *= selectedCar.drag;
      sim.current.speed = THREE.MathUtils.clamp(sim.current.speed, -selectedCar.maxSpeed * 0.35, selectedCar.maxSpeed);

      if (Math.abs(sim.current.speed) > 0.2) {
        const steer = (controls.left ? 1 : 0) - (controls.right ? 1 : 0);
        const steerScale = Math.min(1, Math.abs(sim.current.speed) / (selectedCar.maxSpeed * 0.45));
        sim.current.heading += steer * selectedCar.turnRate * steerScale * dt * Math.sign(sim.current.speed || 1);
      }

      // Positive speed always moves the car forward toward -Z.
      const dirX = Math.sin(sim.current.heading);
      const dirZ = -Math.cos(sim.current.heading);
      sim.current.x += dirX * sim.current.speed * dt;
      sim.current.z += dirZ * sim.current.speed * dt;
      sim.current.x = THREE.MathUtils.clamp(sim.current.x, -4.2, 4.2);
    } else if (step !== "play") {
      sim.current.speed = THREE.MathUtils.lerp(sim.current.speed, 0, 0.08);
      sim.current.x = THREE.MathUtils.lerp(sim.current.x, 0, 0.08);
      sim.current.z = THREE.MathUtils.lerp(sim.current.z, 12, 0.08);
      sim.current.heading = THREE.MathUtils.lerp(sim.current.heading, 0, 0.08);
    }

    if (Math.abs(sim.current.z - centerRef.current) > 10) {
      centerRef.current = sim.current.z;
      setWorldCenterZ(sim.current.z);
    }

    onTelemetry({
      speed: Math.abs(sim.current.speed),
      x: sim.current.x,
      z: sim.current.z,
      heading: sim.current.heading,
      movingForward: sim.current.speed > 0,
    });

    carRef.current.position.set(sim.current.x, 0, sim.current.z);
    carRef.current.rotation.y = sim.current.heading;

    if (step === "home") {
      camera.position.lerp(new THREE.Vector3(-8, 5.5, 18), 0.05);
      camera.lookAt(0, 1, 10);
      return;
    }

    if (step === "select") {
      camera.position.lerp(new THREE.Vector3(0, selectedCar.cameraHeight, 8.8), 0.08);
      camera.lookAt(0, selectedCar.lookHeight, 12);
      return;
    }

    const followX = sim.current.x - Math.sin(sim.current.heading) * selectedCar.cameraDistance;
    const followZ = sim.current.z + Math.cos(sim.current.heading) * selectedCar.cameraDistance;
    camera.position.lerp(new THREE.Vector3(followX, selectedCar.cameraHeight, followZ), 0.09);
    camera.lookAt(sim.current.x, selectedCar.lookHeight, sim.current.z - 2);
  });

  return (
    <>
      <WorldEnvironment centerZ={worldCenterZ} />
      <group ref={carRef}>
        <CarModel config={selectedCar} />
      </group>
    </>
  );
}
