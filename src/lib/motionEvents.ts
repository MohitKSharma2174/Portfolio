export type MotionEventType =
  | "type-char"
  | "box-drag-start"
  | "box-snap"
  | "hover-tick"
  | "nav-switch"
  | "hit-rattle"
  | "hit-boing"
  | "hit-poke"
  | "hit-wake"
  | "hit-sleep"
  | "email-copied"
  | "start-tour"
  | "name-morph"
  | "name-return"
  | "warrior-hover-berserker"
  | "warrior-hover-gunslinger"
  | "warrior-attack-berserker"
  | "warrior-attack-revolver"
  | "warrior-attack-shotgun"
  | "warrior-swap"
  | "warrior-changed"
  | "warrior-shockwave"
  | "warrior-drop"
  | "warrior-banner-shoot"
  | "warrior-banner-slash"
  | "warrior-fourthwall-slash"
  | "warrior-fourthwall-shot"
  | "warrior-ambush-kill";

export interface MotionEventPayload {
  persona?: string;
  label?: string;
  char?: string;
  width?: number;
  height?: number;
  href?: string;
  vx?: number;
  vy?: number;
  count?: number;
  x?: number;
  y?: number;
  radius?: number;
  strength?: number;
}

export type MotionEventListener = (
  type: MotionEventType,
  payload?: MotionEventPayload
) => void;

const listeners = new Set<MotionEventListener>();
let lastTypeCharAt = 0;

export function emitMotionEvent(
  type: MotionEventType,
  payload?: MotionEventPayload
): void {
  if (type === "type-char") {
    const now =
      typeof performance !== "undefined" ? performance.now() : Date.now();
    if (now - lastTypeCharAt < 32) {
      return;
    }
    lastTypeCharAt = now;
  }

  for (const listener of listeners) {
    try {
      listener(type, payload);
    } catch {
      // Keep event bus resilient to external listener errors
    }
  }
}

export function subscribeMotionEvent(
  listener: MotionEventListener
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
