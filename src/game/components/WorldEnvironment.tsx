import { Clouds, Cloud, Environment, MeshReflectorMaterial, Sky } from "@react-three/drei";
import { useMemo } from "react";
import { pseudoRandom } from "../utils";

function InfiniteRoad({ centerZ }: { centerZ: number }) {
  const chunkLength = 120;
  const halfChunks = 3;
  const centerChunk = Math.floor(centerZ / chunkLength);
  const chunks = [];
  for (let i = centerChunk - halfChunks; i <= centerChunk + halfChunks; i += 1) chunks.push(i);
  const lineCount = Math.floor(chunkLength / 6);

  return (
    <>
      {chunks.map((chunkId) => {
        const zPos = chunkId * chunkLength + chunkLength * 0.5;
        return (
          <group key={chunkId}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, zPos]} receiveShadow>
              <planeGeometry args={[9.5, chunkLength]} />
              <MeshReflectorMaterial
                blur={[300, 80]}
                resolution={512}
                mixStrength={22}
                mixBlur={1.1}
                roughness={0.35}
                metalness={0.65}
                color="#2f343e"
                mirror={0.4}
              />
            </mesh>
            {Array.from({ length: lineCount }).map((_, idx) => (
              <mesh key={`${chunkId}-line-${idx}`} position={[0, 0.04, zPos - chunkLength / 2 + idx * 6 + 3]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.25, 3]} />
                <meshBasicMaterial color="#f8fafc" />
              </mesh>
            ))}
          </group>
        );
      })}
    </>
  );
}

function InfiniteProps({ centerZ }: { centerZ: number }) {
  const segmentSize = 24;
  const range = 16;
  const centerSegment = Math.floor(centerZ / segmentSize);
  const segments = [];
  for (let i = centerSegment - range; i <= centerSegment + range; i += 1) segments.push(i);

  return (
    <>
      {segments.map((seg) => {
        const zBase = seg * segmentSize;
        return (
          <group key={seg}>
            {Array.from({ length: 6 }).map((_, i) => {
              const seed = seg * 19 + i * 7;
              const side = i % 2 === 0 ? -1 : 1;
              const x = side * (11 + pseudoRandom(seed) * 10);
              const z = zBase + pseudoRandom(seed + 2) * segmentSize;
              const treeH = 2 + pseudoRandom(seed + 4) * 1.5;
              return (
                <group key={`${seg}-${i}`} position={[x, 0, z]}>
                  <mesh castShadow position={[0, treeH * 0.35, 0]}>
                    <cylinderGeometry args={[0.16, 0.24, treeH * 0.7, 8]} />
                    <meshStandardMaterial color="#7c5234" roughness={1} />
                  </mesh>
                  <mesh castShadow position={[0, treeH * 0.9, 0]}>
                    <coneGeometry args={[0.9 + pseudoRandom(seed + 7) * 0.5, treeH, 10]} />
                    <meshStandardMaterial color="#1f7a36" roughness={0.9} />
                  </mesh>
                </group>
              );
            })}
          </group>
        );
      })}
    </>
  );
}

function Mountains() {
  const rocks = useMemo(() => {
    const list: { x: number; z: number; s: number }[] = [];
    for (let i = -20; i <= 20; i += 1) {
      list.push({ x: -65 - (i % 5), z: i * 35, s: 10 + (i % 4) * 3 });
      list.push({ x: 65 + (i % 6), z: i * 34 + 10, s: 11 + (i % 3) * 4 });
    }
    return list;
  }, []);

  return (
    <>
      {rocks.map((rock, idx) => (
        <mesh key={idx} position={[rock.x, rock.s * 0.35, rock.z]} castShadow>
          <coneGeometry args={[rock.s, rock.s * 0.9, 6]} />
          <meshStandardMaterial color="#5b6572" roughness={0.95} />
        </mesh>
      ))}
    </>
  );
}

export function WorldEnvironment({ centerZ }: { centerZ: number }) {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight castShadow position={[24, 30, 8]} intensity={1.25} shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <Sky sunPosition={[120, 24, 40]} turbidity={7} rayleigh={1.1} />
      <Environment preset="sunset" />
      <Clouds>
        <Cloud position={[-25, 16, -30]} speed={0.2} opacity={0.5} />
        <Cloud position={[12, 20, 20]} speed={0.25} opacity={0.45} />
        <Cloud position={[35, 17, -5]} speed={0.17} opacity={0.4} />
      </Clouds>

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[900, 900]} />
        <meshStandardMaterial color="#3b8b45" roughness={0.95} metalness={0.02} />
      </mesh>

      <InfiniteRoad centerZ={centerZ} />
      <InfiniteProps centerZ={centerZ} />
      <Mountains />
    </>
  );
}
