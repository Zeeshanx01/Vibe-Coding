import type { CarConfig, ControlKey, GameStep } from "../types";
import { formatTime } from "../utils";

type OverlayProps = {
  step: GameStep;
  selectedCar: CarConfig;
  selectedIndex: number;
  totalCars: number;
  speed: number;
  lap: number;
  checkpoint: number;
  totalCheckpoints: number;
  elapsed: number;
  bestTime: number | null;
  paused: boolean;
  onSelectCar: (index: number) => void;
  onGoHome: () => void;
  onGoSelect: () => void;
  onStartPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onSetControl: (key: ControlKey, pressed: boolean) => void;
};

export function GameOverlays(props: OverlayProps) {
  const {
    step,
    selectedCar,
    selectedIndex,
    totalCars,
    speed,
    lap,
    checkpoint,
    totalCheckpoints,
    elapsed,
    bestTime,
    paused,
    onSelectCar,
    onGoHome,
    onGoSelect,
    onStartPlay,
    onPause,
    onResume,
    onSetControl,
  } = props;

  return (
    <>
      {step === "home" && (
        <section className="absolute inset-0 flex flex-col items-center justify-center bg-black/15 text-center backdrop-blur-[1px]">
          <h1 className="text-6xl font-extrabold tracking-wide drop-shadow-lg">Road Legends 3D</h1>
          <p className="mt-4 max-w-xl text-lg text-slate-100">Drive through a realistic infinite world, pick your car, and beat your lap time.</p>
          <button className="mt-8 rounded-full bg-blue-500 px-10 py-3 text-lg font-semibold transition hover:bg-blue-400" onClick={onGoSelect}>
            Continue
          </button>
        </section>
      )}

      {step === "select" && (
        <section className="absolute inset-0 flex flex-col items-center justify-center bg-black/20">
          <h2 className="text-4xl font-bold">Choose Your Car</h2>
          <p className="mt-2 text-lg text-slate-100">{selectedCar.name}</p>
          <p className="mt-1 text-sm text-slate-200">Top Speed: {selectedCar.maxSpeed} | Handling: {(selectedCar.turnRate * 10).toFixed(0)}</p>
          <div className="mt-8 flex items-center gap-4">
            <button className="rounded-full bg-white/20 px-5 py-3 text-2xl font-semibold hover:bg-white/30" onClick={() => onSelectCar((selectedIndex - 1 + totalCars) % totalCars)}>
              ←
            </button>
            <button className="rounded-full bg-white/20 px-5 py-3 text-2xl font-semibold hover:bg-white/30" onClick={() => onSelectCar((selectedIndex + 1) % totalCars)}>
              →
            </button>
          </div>
          <div className="mt-8 flex gap-4">
            <button className="rounded-full bg-slate-700/80 px-8 py-3 font-semibold hover:bg-slate-600/80" onClick={onGoHome}>
              Home
            </button>
            <button className="rounded-full bg-emerald-500 px-8 py-3 font-semibold hover:bg-emerald-400" onClick={onStartPlay}>
              Continue
            </button>
          </div>
        </section>
      )}

      {step === "play" && (
        <>
          <div className="absolute left-5 top-5 rounded-xl bg-black/40 px-4 py-2 text-sm leading-6">
            <p>{selectedCar.name}</p>
            <p>{Math.round(speed)} km/h</p>
            <p>Lap: {lap}</p>
            <p>
              Checkpoint: {checkpoint}/{totalCheckpoints}
            </p>
            <p>Time: {formatTime(elapsed)}</p>
            <p>Best: {bestTime ? formatTime(bestTime) : "--:--.--"}</p>
          </div>
          <button className="absolute right-5 top-5 rounded-lg bg-black/50 px-4 py-2 hover:bg-black/65" onClick={onPause}>
            Pause
          </button>
          <div className="absolute bottom-8 left-1/2 grid -translate-x-1/2 grid-cols-3 gap-3">
            <button className="col-start-2 rounded-lg bg-black/45 px-5 py-3 text-xl hover:bg-black/60" onPointerDown={() => onSetControl("up", true)} onPointerUp={() => onSetControl("up", false)} onPointerLeave={() => onSetControl("up", false)}>
              ↑
            </button>
            <button className="rounded-lg bg-black/45 px-5 py-3 text-xl hover:bg-black/60" onPointerDown={() => onSetControl("left", true)} onPointerUp={() => onSetControl("left", false)} onPointerLeave={() => onSetControl("left", false)}>
              ←
            </button>
            <button className="rounded-lg bg-black/45 px-5 py-3 text-xl hover:bg-black/60" onPointerDown={() => onSetControl("down", true)} onPointerUp={() => onSetControl("down", false)} onPointerLeave={() => onSetControl("down", false)}>
              ↓
            </button>
            <button className="rounded-lg bg-black/45 px-5 py-3 text-xl hover:bg-black/60" onPointerDown={() => onSetControl("right", true)} onPointerUp={() => onSetControl("right", false)} onPointerLeave={() => onSetControl("right", false)}>
              →
            </button>
          </div>
          {paused && (
            <section className="absolute inset-0 flex flex-col items-center justify-center bg-black/55">
              <h3 className="text-4xl font-bold">Paused</h3>
              <div className="mt-6 flex gap-4">
                <button className="rounded-full bg-blue-500 px-8 py-3 font-semibold hover:bg-blue-400" onClick={onResume}>
                  Resume
                </button>
                <button className="rounded-full bg-slate-700 px-8 py-3 font-semibold hover:bg-slate-600" onClick={onGoHome}>
                  Home
                </button>
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}
