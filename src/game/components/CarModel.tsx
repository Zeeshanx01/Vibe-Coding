import { Suspense, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { CarConfig } from "../types";

function FallbackCar() {
  return (
    <group>
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.5, 3.2]} />
        <meshStandardMaterial color="#ef4444" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.95, -0.15]} castShadow>
        <boxGeometry args={[1.25, 0.42, 1.55]} />
        <meshStandardMaterial color="#cde9ff" metalness={0.2} roughness={0.08} />
      </mesh>
    </group>
  );
}

function LoadedCar({ config }: { config: CarConfig }) {
  const gltf = useGLTF(config.modelUrl);
  const model = useMemo(() => gltf.scene.clone(true), [gltf.scene]);

  useMemo(() => {
    model.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }, [model]);

  return (
    <primitive
      object={model}
      scale={config.modelScale}
      position={[0, config.modelYOffset, 0]}
      rotation={[0, config.modelRotationY, 0]}
    />
  );
}

export function CarModel({ config }: { config: CarConfig }) {
  return (
    <Suspense fallback={<FallbackCar />}>
      <LoadedCar config={config} />
    </Suspense>
  );
}
