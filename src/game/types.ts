export type GameStep = "home" | "select" | "play";
export type ControlKey = "up" | "down" | "left" | "right";

export type ControlsState = Record<ControlKey, boolean>;

export type CarConfig = {
  name: string;
  modelUrl: string;
  modelScale: number;
  modelYOffset: number;
  modelRotationY: number;
  maxSpeed: number;
  accel: number;
  brakePower: number;
  turnRate: number;
  drag: number;
  cameraDistance: number;
  cameraHeight: number;
  lookHeight: number;
};

export type Telemetry = {
  speed: number;
  x: number;
  z: number;
  heading: number;
  movingForward: boolean;
};
