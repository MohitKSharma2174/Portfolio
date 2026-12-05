"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { subscribeMotionEvent } from "@/lib/motionEvents";
import {
  isAudioRunning,
  playBoxSnap,
  playEmailCopied,
  playHitBoing,
  playHitPoke,
  playHitRattle,
  playHitWake,
  playHoverTick,
  playNameMorph,
  playNameReturn,
  playNavSwitch,
  playScrollTick,
  playToggleOn,
  playTypeTick,
  playWarriorAmbushKill,
  playWarriorAttackBerserker,
  playWarriorAttackRevolver,
  playWarriorAttackShotgun,
  playWarriorBannerShoot,
  playWarriorBannerSlash,
  playWarriorDrop,
  playWarriorFourthWallShot,
  playWarriorFourthWallSlash,
  playWarriorHoverBerserker,
  playWarriorHoverGunslinger,
  playWarriorSwap,
  unlockAudio,
} from "@/lib/soundEngine";

const SOUND_STORAGE_KEY = "mks_sound_enabled";

interface SoundSnapshot {
  hydrated: boolean;
  isSoundEnabled: boolean;
  isUnlocked: boolean;
}

const SERVER_SOUND_SNAPSHOT: SoundSnapshot = {
  hydrated: false,
  isSoundEnabled: true,
  isUnlocked: false,
};

let soundState: SoundSnapshot = { ...SERVER_SOUND_SNAPSHOT };
let soundInitialized = false;
const soundListeners = new Set<() => void>();

function emitSoundState() {
  for (const listener of soundListeners) {
    listener();
  }
}

function readStoredSoundEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(SOUND_STORAGE_KEY);
    return raw !== "false";
  } catch {
    return true;
  }
}

function writeStoredSoundEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage errors
  }
}

function ensureSoundInitialized() {
  if (soundInitialized || typeof window === "undefined") return;
  soundInitialized = true;
  soundState = {
    hydrated: true,
    isSoundEnabled: readStoredSoundEnabled(),
    isUnlocked: isAudioRunning(),
  };
}

function subscribeSoundStore(listener: () => void): () => void {
  ensureSoundInitialized();
  soundListeners.add(listener);
  return () => {
    soundListeners.delete(listener);
  };
}

function getSoundSnapshot(): SoundSnapshot {
  ensureSoundInitialized();
  return soundState;
}

function getServerSoundSnapshot(): SoundSnapshot {
  return SERVER_SOUND_SNAPSHOT;
}

function updateSoundState(partial: Partial<SoundSnapshot>) {
  soundState = { ...soundState, ...partial };
  emitSoundState();
}

export interface SoundContextValue extends SoundSnapshot {
  toggleSound: () => Promise<void>;
  playClick: () => void;
  unlockAndEnableFromGate: () => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

export function SoundProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribeSoundStore,
    getSoundSnapshot,
    getServerSoundSnapshot
  );
  const pathname = usePathname();

  const lastScrollYRef = useRef(0);
  const accumulatedPxRef = useRef(0);
  const lastScrollTsRef = useRef(0);

  // Immediate unlock attempt on mount when sound is enabled
  useEffect(() => {
    if (!snapshot.hydrated || !snapshot.isSoundEnabled || snapshot.isUnlocked) {
      return;
    }

    let cancelled = false;
    void unlockAudio(false).then((running) => {
      if (!cancelled && running) {
        updateSoundState({ isUnlocked: true });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [snapshot.hydrated, snapshot.isSoundEnabled, snapshot.isUnlocked]);

  // Passive one-time unlock listeners across pointerdown, click, keydown, touchstart, and wheel
  useEffect(() => {
    if (!snapshot.hydrated || !snapshot.isSoundEnabled || snapshot.isUnlocked) {
      return;
    }

    let cleanedUp = false;

    const handleGesture = (event: Event) => {
      if (cleanedUp) return;
      const target = event.target;
      if (
        (event.type === "pointerdown" ||
          event.type === "click" ||
          event.type === "touchstart") &&
        target instanceof Element &&
        target.closest("[data-sound-toggle]")
      ) {
        return;
      }

      const canUnlock = event.isTrusted && event.type !== "wheel";
      void unlockAudio(canUnlock).then((running) => {
        if (!cleanedUp && running) {
          updateSoundState({ isUnlocked: true });
          cleanup();
        }
      });
    };

    const cleanup = () => {
      cleanedUp = true;
      window.removeEventListener("pointerdown", handleGesture, true);
      window.removeEventListener("click", handleGesture, true);
      window.removeEventListener("keydown", handleGesture, true);
      window.removeEventListener("touchstart", handleGesture, true);
      window.removeEventListener("wheel", handleGesture, true);
    };

    window.addEventListener("pointerdown", handleGesture, {
      passive: true,
      capture: true,
    });
    window.addEventListener("click", handleGesture, {
      passive: true,
      capture: true,
    });
    window.addEventListener("keydown", handleGesture, {
      passive: true,
      capture: true,
    });
    window.addEventListener("touchstart", handleGesture, {
      passive: true,
      capture: true,
    });
    window.addEventListener("wheel", handleGesture, {
      passive: true,
      capture: true,
    });

    return cleanup;
  }, [snapshot.hydrated, snapshot.isSoundEnabled, snapshot.isUnlocked]);

  // Subscribe to Phase 2 motionEvents bridge
  useEffect(() => {
    return subscribeMotionEvent((type) => {
      if (!soundState.isSoundEnabled || !isAudioRunning() || document.hidden) {
        return;
      }

      switch (type) {
        case "type-char":
          playTypeTick();
          break;
        case "box-snap":
          playBoxSnap();
          break;
        case "hover-tick":
          playHoverTick();
          break;
        case "nav-switch":
          playNavSwitch();
          break;
        case "hit-rattle":
          playHitRattle();
          break;
        case "hit-boing":
          playHitBoing();
          break;
        case "hit-poke":
          playHitPoke();
          break;
        case "hit-wake":
          playHitWake();
          break;
        case "email-copied":
          playEmailCopied();
          break;
        case "name-morph":
          playNameMorph();
          break;
        case "name-return":
          playNameReturn();
          break;
        case "warrior-hover-berserker":
          playWarriorHoverBerserker();
          break;
        case "warrior-hover-gunslinger":
          playWarriorHoverGunslinger();
          break;
        case "warrior-attack-berserker":
          playWarriorAttackBerserker();
          break;
        case "warrior-attack-revolver":
          playWarriorAttackRevolver();
          break;
        case "warrior-attack-shotgun":
          playWarriorAttackShotgun();
          break;
        case "warrior-swap":
          playWarriorSwap();
          break;
        case "warrior-drop":
          playWarriorDrop();
          break;
        case "warrior-banner-shoot":
          playWarriorBannerShoot();
          break;
        case "warrior-banner-slash":
          playWarriorBannerSlash();
          break;
        case "warrior-fourthwall-slash":
          playWarriorFourthWallSlash();
          break;
        case "warrior-fourthwall-shot":
          playWarriorFourthWallShot();
          break;
        case "warrior-ambush-kill":
          playWarriorAmbushKill();
          break;
        case "box-drag-start":
          break;
      }
    });
  }, []);

  // Reset scroll tracking on route transitions
  useEffect(() => {
    if (typeof window === "undefined") return;
    lastScrollYRef.current = window.scrollY;
    accumulatedPxRef.current = 0;
    lastScrollTsRef.current = performance.now();
  }, [pathname]);

  // Global passive dev-style tactile scroll audio listener
  useEffect(() => {
    if (typeof window === "undefined") return;
    lastScrollYRef.current = window.scrollY;
    lastScrollTsRef.current = performance.now();

    const handleScroll = () => {
      const currentY = window.scrollY;
      const now = performance.now();
      const deltaY = Math.abs(currentY - lastScrollYRef.current);
      const dt = now - lastScrollTsRef.current;

      lastScrollYRef.current = currentY;
      lastScrollTsRef.current = now;

      if (!soundState.isSoundEnabled || !isAudioRunning() || document.hidden) {
        accumulatedPxRef.current = 0;
        return;
      }

      if (deltaY > 550) {
        accumulatedPxRef.current = 0;
        return;
      }

      accumulatedPxRef.current += deltaY;
      const stepPx = window.innerWidth < 640 ? 88 : 72;

      if (accumulatedPxRef.current >= stepPx) {
        accumulatedPxRef.current = accumulatedPxRef.current % stepPx;
        const velocity = Math.min(1, deltaY / Math.max(16, dt) / 3.2);
        playScrollTick(velocity);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleSound = useCallback(async () => {
    const currentlyEnabled = soundState.isSoundEnabled;
    const currentlyUnlocked = soundState.isUnlocked && isAudioRunning();

    if (currentlyEnabled && !currentlyUnlocked) {
      const unlocked = await unlockAudio(true);
      updateSoundState({
        isSoundEnabled: true,
        isUnlocked: unlocked,
      });
      if (unlocked) {
        playToggleOn();
      }
      return;
    }

    if (!currentlyEnabled) {
      writeStoredSoundEnabled(true);
      const unlocked = await unlockAudio(true);
      updateSoundState({
        isSoundEnabled: true,
        isUnlocked: unlocked,
      });
      if (unlocked) {
        playToggleOn();
      }
      return;
    }

    writeStoredSoundEnabled(false);
    updateSoundState({ isSoundEnabled: false });
  }, []);

  const playClick = useCallback(() => {
    if (!soundState.isSoundEnabled || document.hidden) return;
    if (isAudioRunning()) {
      playNavSwitch();
      return;
    }
    void unlockAudio(true).then((running) => {
      if (running) {
        updateSoundState({ isUnlocked: true });
        if (soundState.isSoundEnabled && !document.hidden) {
          playNavSwitch();
        }
      }
    });
  }, []);

  const unlockAndEnableFromGate = useCallback(() => {
    const enabled = readStoredSoundEnabled();
    // Synchronously invoke unlockAudio(true) on the user gesture call stack for Safari/iOS
    const unlockPromise = unlockAudio(true);
    let confirmed = false;

    const handleRunning = (running: boolean) => {
      if (!running || confirmed) return;
      confirmed = true;
      updateSoundState({
        isSoundEnabled: enabled,
        isUnlocked: true,
      });
      if (enabled && !document.hidden) {
        playToggleOn();
      }
    };

    if (isAudioRunning()) {
      handleRunning(true);
    }

    void unlockPromise.then(handleRunning);
  }, []);

  return (
    <SoundContext.Provider
      value={{
        ...snapshot,
        toggleSound,
        playClick,
        unlockAndEnableFromGate,
      }}
    >
      {children}
    </SoundContext.Provider>
  );
}

export function useSound(): SoundContextValue {
  const ctx = useContext(SoundContext);
  if (!ctx) {
    throw new Error("useSound must be used within a SoundProvider");
  }
  return ctx;
}
