import { useEffect, useState } from "react";
import type { ControlKey, ControlsState } from "../types";

const INITIAL_CONTROLS: ControlsState = { up: false, down: false, left: false, right: false };

export function useControls(onFirstInput?: () => void) {
  const [controls, setControls] = useState<ControlsState>(INITIAL_CONTROLS);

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
      onFirstInput?.();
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
  }, [onFirstInput]);

  const setControl = (key: ControlKey, pressed: boolean) => {
    if (pressed) onFirstInput?.();
    setControls((prev) => ({ ...prev, [key]: pressed }));
  };

  const resetControls = () => setControls(INITIAL_CONTROLS);

  return { controls, setControl, resetControls };
}
