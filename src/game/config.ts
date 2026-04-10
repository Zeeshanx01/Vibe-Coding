import type { CarConfig } from "./types";

export const CAR_OPTIONS: CarConfig[] = [
  {
    name: "Falcon GT",
    modelUrl: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/ToyCar/glTF-Binary/ToyCar.glb",
    modelScale: 0.33,
    modelYOffset: 0.12,
    modelRotationY: Math.PI,
    maxSpeed: 30,
    accel: 20,
    brakePower: 22,
    turnRate: 1.75,
    drag: 0.985,
    cameraDistance: 6,
    cameraHeight: 3.3,
    lookHeight: 1.1,
  },
  {
    name: "Storm XR",
    modelUrl: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/CesiumMilkTruck/glTF-Binary/CesiumMilkTruck.glb",
    modelScale: 0.82,
    modelYOffset: 0.08,
    modelRotationY: Math.PI,
    maxSpeed: 28,
    accel: 17,
    brakePower: 20,
    turnRate: 1.45,
    drag: 0.988,
    cameraDistance: 7.2,
    cameraHeight: 4.1,
    lookHeight: 1.5,
  },
  {
    name: "Terra V12",
    modelUrl: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Buggy/glTF-Binary/Buggy.glb",
    modelScale: 0.8,
    modelYOffset: 0.04,
    modelRotationY: Math.PI,
    maxSpeed: 33,
    accel: 19,
    brakePower: 23,
    turnRate: 1.95,
    drag: 0.984,
    cameraDistance: 6.6,
    cameraHeight: 3.5,
    lookHeight: 1.25,
  },
];

export const TOTAL_CHECKPOINTS = 6;
export const CHECKPOINT_SPACING = 190;
