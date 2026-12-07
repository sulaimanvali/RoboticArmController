import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ALL_KEY_DEFS,
  ArmPose,
  ArmSequence,
  ConnectionMode,
  ControlKeyDef,
  DEFAULT_POSE,
  SequenceStep,
  USB_SETUP,
  VENDOR_ID,
} from '../types/arm';

const SEQUENCES_STORAGE_KEY = 'owi535_saved_sequences_v1';
const PREFS_STORAGE_KEY = 'owi535_android_prefs_v1';
const GEAR_GUARD_LIMIT_MS = 5000;

const BUILT_IN_SEQUENCES: ArmSequence[] = [
  {
    id: 'builtin-wave',
    name: 'Wave Hello',
    builtIn: true,
    steps: [
      { byte0: 0x40, byte1: 0x00, byte2: 0x01, durationMs: 700, label: 'Shoulder Back + LED' },
      { byte0: 0x10, byte1: 0x00, byte2: 0x01, durationMs: 600, label: 'Elbow Up' },
      { byte0: 0x04, byte1: 0x00, byte2: 0x01, durationMs: 450, label: 'Wrist Up' },
      { byte0: 0x08, byte1: 0x00, byte2: 0x01, durationMs: 450, label: 'Wrist Down' },
      { byte0: 0x04, byte1: 0x00, byte2: 0x01, durationMs: 450, label: 'Wrist Up' },
      { byte0: 0x08, byte1: 0x00, byte2: 0x00, durationMs: 450, label: 'Wrist Down' },
    ],
  },
  {
    id: 'builtin-pick',
    name: 'Pick & Lift',
    builtIn: true,
    steps: [
      { byte0: 0x02, byte1: 0x00, byte2: 0x01, durationMs: 650, label: 'Open Grip + LED' },
      { byte0: 0x80, byte1: 0x00, byte2: 0x01, durationMs: 800, label: 'Shoulder Forward' },
      { byte0: 0x20, byte1: 0x00, byte2: 0x01, durationMs: 600, label: 'Elbow Down' },
      { byte0: 0x01, byte1: 0x00, byte2: 0x01, durationMs: 700, label: 'Close Grip' },
      { byte0: 0x10, byte1: 0x00, byte2: 0x01, durationMs: 750, label: 'Elbow Up' },
      { byte0: 0x40, byte1: 0x02, byte2: 0x00, durationMs: 850, label: 'Lift & Turn Left' },
    ],
  },
  {
    id: 'builtin-beacon',
    name: 'LED & Grip Check',
    builtIn: true,
    steps: [
      { byte0: 0x00, byte1: 0x00, byte2: 0x01, durationMs: 400, label: 'LED On' },
      { byte0: 0x02, byte1: 0x00, byte2: 0x01, durationMs: 450, label: 'Open Grip' },
      { byte0: 0x01, byte1: 0x00, byte2: 0x00, durationMs: 450, label: 'Close Grip + LED Off' },
      { byte0: 0x00, byte1: 0x00, byte2: 0x01, durationMs: 400, label: 'LED On' },
      { byte0: 0x00, byte1: 0x00, byte2: 0x00, durationMs: 300, label: 'LED Off' },
    ],
  },
];

function formatPacket(bytes: Uint8Array): string {
  return Array.from(bytes, (v) => v.toString(16).padStart(2, '0')).join(' ');
}

function describePacket(b0: number, b1: number, b2: number): string {
  const parts: string[] = [];
  for (const k of ALL_KEY_DEFS) {
    if (k.byte === 0 && (b0 & k.mask)) parts.push(`${k.id.split('-')[0]} ${k.label}`);
    if (k.byte === 1 && (b1 & k.mask)) parts.push(`base ${k.label}`);
    if (k.byte === 2 && (b2 & k.mask)) parts.push('LED');
  }
  return parts.length > 0 ? parts.join(' + ') : 'Pause';
}

interface AndroidPrefs {
  haptics: boolean;
  wakeLock: boolean;
  gearGuard: boolean;
}

function loadPrefs(): AndroidPrefs {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AndroidPrefs>;
      return {
        haptics: parsed.haptics ?? true,
        wakeLock: parsed.wakeLock ?? true,
        gearGuard: parsed.gearGuard ?? true,
      };
    }
  } catch {
    // ignore storage failures
  }
  return { haptics: true, wakeLock: true, gearGuard: true };
}

function loadCustomSequences(): ArmSequence[] {
  try {
    const raw = localStorage.getItem(SEQUENCES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ArmSequence[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage failures
  }
  return [];
}

export function useArmController() {
  const initialPrefs = useRef(loadPrefs());

  const [mode, setMode] = useState<ConnectionMode>('disconnected');
  const [deviceInfo, setDeviceInfo] = useState<{
    productName: string;
    manufacturerName?: string;
    vendorId: number;
    productId: number;
    serialNumber?: string;
  } | null>(null);

  const [heldKeys, setHeldKeys] = useState<Set<string>>(() => new Set());
  const [packetBytes, setPacketBytes] = useState<[number, number, number]>([0, 0, 0]);
  const [lastPacketHex, setLastPacketHex] = useState<string>('–');
  const [ledOn, setLedOn] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');
  const [notice, setNotice] = useState<string>('');
  const [pose, setPose] = useState<ArmPose>(DEFAULT_POSE);
  const [holdElapsedMs, setHoldElapsedMs] = useState<number>(0);

  // Android ergonomics prefs
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(initialPrefs.current.haptics);
  const [wakeLockEnabled, setWakeLockEnabled] = useState<boolean>(initialPrefs.current.wakeLock);
  const [gearGuardEnabled, setGearGuardEnabled] = useState<boolean>(initialPrefs.current.gearGuard);
  const [wakeLockActive, setWakeLockActive] = useState<boolean>(false);

  // Sequences
  const [customSequences, setCustomSequences] = useState<ArmSequence[]>(() => loadCustomSequences());
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordedStepsCount, setRecordedStepsCount] = useState<number>(0);
  const [playingSequenceId, setPlayingSequenceId] = useState<string | null>(null);
  const [playingStepIndex, setPlayingStepIndex] = useState<number>(-1);

  // Mutable refs for zero-latency hardware IO
  const deviceRef = useRef<USBDevice | null>(null);
  const modeRef = useRef<ConnectionMode>('disconnected');
  const stateRef = useRef<Uint8Array>(new Uint8Array(3));
  const heldRef = useRef<Set<string>>(new Set());
  const queueRef = useRef<Promise<unknown>>(Promise.resolve());
  const wakeLockSentinelRef = useRef<WakeLockSentinel | null>(null);
  const holdStartRef = useRef<number | null>(null);
  const gearGuardEnabledRef = useRef<boolean>(gearGuardEnabled);
  const hapticsEnabledRef = useRef<boolean>(hapticsEnabled);

  // Recording refs
  const isRecordingRef = useRef<boolean>(false);
  const recordedStepsRef = useRef<SequenceStep[]>([]);
  const lastStepStateRef = useRef<[number, number, number] | null>(null);
  const lastStepTimeRef = useRef<number>(0);

  // Playback abort controller
  const playbackAbortRef = useRef<{ aborted: boolean }>({ aborted: false });

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    gearGuardEnabledRef.current = gearGuardEnabled;
    hapticsEnabledRef.current = hapticsEnabled;
    try {
      localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({ haptics: hapticsEnabled, wakeLock: wakeLockEnabled, gearGuard: gearGuardEnabled })
      );
    } catch {
      // ignore
    }
  }, [hapticsEnabled, wakeLockEnabled, gearGuardEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(SEQUENCES_STORAGE_KEY, JSON.stringify(customSequences));
    } catch {
      // ignore
    }
  }, [customSequences]);

  const vibrate = useCallback((pattern: number | number[]) => {
    if (!hapticsEnabledRef.current) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // ignore on unsupported devices
      }
    }
  }, []);

  const handleUsbError = useCallback((err: unknown) => {
    const errorObj = err as { name?: string; message?: string } | null;
    const name = errorObj?.name ?? '';
    const msg = errorObj?.message ?? String(err ?? '');
    if (name === 'NetworkError' && /disconnected/i.test(msg)) {
      deviceRef.current = null;
      setDeviceInfo(null);
      setMode('disconnected');
      setMessage('The arm was unplugged. Plug it back in via USB-OTG and tap Connect.');
    } else if (name === 'SecurityError') {
      setMessage('Browser blocked USB access. Ensure the app is opened over https:// or localhost and grant USB permission.');
    } else if (name === 'NetworkError' || name === 'InvalidStateError') {
      setMessage('Could not communicate with the arm. Close any other app using it, or verify your USB-OTG adapter and driver.');
    } else {
      setMessage(`USB error: ${msg}`);
    }
  }, []);

  const commitRecordingStep = useCallback((nextBytes: [number, number, number]) => {
    if (!isRecordingRef.current) return;
    const now = performance.now();
    const prev = lastStepStateRef.current;

    if (prev !== null) {
      const duration = Math.round(now - lastStepTimeRef.current);
      const hadActivity = prev[0] !== 0 || prev[1] !== 0 || prev[2] !== 0;
      // Record movement steps, or brief pauses after activity has started
      if (duration >= 60 && (hadActivity || recordedStepsRef.current.length > 0)) {
        recordedStepsRef.current.push({
          byte0: prev[0],
          byte1: prev[1],
          byte2: prev[2],
          durationMs: Math.min(duration, 5000),
          label: describePacket(prev[0], prev[1], prev[2]),
        });
        setRecordedStepsCount(recordedStepsRef.current.length);
      }
    }

    lastStepStateRef.current = nextBytes;
    lastStepTimeRef.current = now;
  }, []);

  const sendPacket = useCallback(
    (overrideBytes?: Uint8Array) => {
      const data = overrideBytes ? overrideBytes.slice() : stateRef.current.slice();
      const b0 = data[0];
      const b1 = data[1];
      const b2 = data[2];

      setPacketBytes([b0, b1, b2]);
      setLedOn((b2 & 0x01) !== 0);
      commitRecordingStep([b0, b1, b2]);

      if (modeRef.current === 'practice') {
        setLastPacketHex(formatPacket(data));
        return;
      }

      const d = deviceRef.current;
      if (!d) return;

      queueRef.current = queueRef.current
        .then(() => {
          const current = deviceRef.current;
          if (!current) return undefined;
          return current.controlTransferOut(USB_SETUP, data);
        })
        .then((res) => {
          if (res && res.status !== 'ok') {
            throw new Error(`Transfer status: ${res.status}`);
          }
          if (deviceRef.current) {
            setLastPacketHex(formatPacket(data));
          }
        })
        .catch(handleUsbError);
    },
    [commitRecordingStep, handleUsbError]
  );

  const stopAll = useCallback(
    (includeLed = false) => {
      playbackAbortRef.current.aborted = true;
      setPlayingSequenceId(null);
      setPlayingStepIndex(-1);

      const hadHeld = heldRef.current.size > 0;
      heldRef.current.clear();
      setHeldKeys(new Set());
      holdStartRef.current = null;
      setHoldElapsedMs(0);

      stateRef.current[0] = 0;
      stateRef.current[1] = 0;
      if (includeLed) {
        stateRef.current[2] = 0;
      }

      if (hadHeld || includeLed || modeRef.current !== 'disconnected') {
        sendPacket();
      }
      if (hadHeld) {
        vibrate([18, 30, 18]);
      }
    },
    [sendPacket, vibrate]
  );

  const pressKey = useCallback(
    (key: ControlKeyDef) => {
      if (modeRef.current === 'disconnected') return;

      // Cancel active sequence playback if user takes manual control
      if (!playbackAbortRef.current.aborted) {
        playbackAbortRef.current.aborted = true;
        setPlayingSequenceId(null);
        setPlayingStepIndex(-1);
      }

      if (key.toggle) {
        const nextOn = (stateRef.current[key.byte] & key.mask) === 0;
        if (nextOn) {
          stateRef.current[key.byte] |= key.mask;
        } else {
          stateRef.current[key.byte] &= ~key.mask;
        }
        vibrate(14);
        sendPacket();
        return;
      }

      if (heldRef.current.has(key.id)) return;
      if (key.oppositeId && heldRef.current.has(key.oppositeId)) return;

      if (heldRef.current.size === 0) {
        holdStartRef.current = performance.now();
        setNotice('');
      }

      heldRef.current.add(key.id);
      setHeldKeys(new Set(heldRef.current));
      stateRef.current[key.byte] |= key.mask;
      vibrate(12);
      sendPacket();
    },
    [sendPacket, vibrate]
  );

  const releaseKey = useCallback(
    (key: ControlKeyDef) => {
      if (key.toggle) return;
      if (!heldRef.current.delete(key.id)) return;

      setHeldKeys(new Set(heldRef.current));
      stateRef.current[key.byte] &= ~key.mask;

      if (heldRef.current.size === 0) {
        holdStartRef.current = null;
        setHoldElapsedMs(0);
      }

      vibrate(7);
      sendPacket();
    },
    [sendPacket, vibrate]
  );

  const openUsbDevice = useCallback(
    async (d: USBDevice) => {
      await d.open();
      if (d.configuration === null) {
        await d.selectConfiguration(1);
      }
      try {
        await d.claimInterface(0);
      } catch (err) {
        console.warn('claimInterface warning:', err);
      }
      deviceRef.current = d;
      modeRef.current = 'usb';
      stateRef.current.fill(0);
      heldRef.current.clear();
      setHeldKeys(new Set());
      setMode('usb');
      setDeviceInfo({
        productName: d.productName || 'OWI-535 Robotic Arm',
        manufacturerName: d.manufacturerName,
        vendorId: d.vendorId,
        productId: d.productId,
        serialNumber: d.serialNumber,
      });
      setMessage('');
      setNotice('');
      sendPacket();
    },
    [sendPacket]
  );

  const connectUsb = useCallback(async () => {
    setMessage('');
    setNotice('');
    if (!navigator.usb) {
      setMessage(
        'WebUSB is not supported in this browser. On Android, open this app in Chrome and connect the arm via a USB-OTG adapter.'
      );
      return;
    }
    try {
      const d = await navigator.usb.requestDevice({ filters: [{ vendorId: VENDOR_ID }] });
      await openUsbDevice(d);
    } catch (err) {
      const errObj = err as { name?: string } | null;
      if (errObj?.name === 'NotFoundError') return; // User closed picker
      deviceRef.current = null;
      setDeviceInfo(null);
      setMode('disconnected');
      handleUsbError(err);
    }
  }, [handleUsbError, openUsbDevice]);

  const disconnect = useCallback(async () => {
    stopAll(true);
    const d = deviceRef.current;
    try {
      await queueRef.current;
    } catch {
      // ignore
    }
    deviceRef.current = null;
    modeRef.current = 'disconnected';
    setDeviceInfo(null);
    setMode('disconnected');
    setLastPacketHex('–');
    setPacketBytes([0, 0, 0]);
    setLedOn(false);
    if (d) {
      try {
        await d.close();
      } catch {
        // ignore
      }
    }
  }, [stopAll]);

  const enablePracticeMode = useCallback(() => {
    if (deviceRef.current) return;
    setMessage('');
    setNotice('Practice Mode active — controls simulate arm movement without USB hardware.');
    modeRef.current = 'practice';
    stateRef.current.fill(0);
    heldRef.current.clear();
    setHeldKeys(new Set());
    setMode('practice');
    setPacketBytes([0, 0, 0]);
    setLastPacketHex('00 00 00');
    setLedOn(false);
  }, []);

  const resetPose = useCallback(() => {
    setPose(DEFAULT_POSE);
  }, []);

  // Auto-reconnect previously permitted OWI-535 USB devices + listen for unplug
  useEffect(() => {
    const usb = navigator.usb;
    if (!usb) return;

    const onDisconnect = (e: USBConnectionEvent) => {
      if (e.device === deviceRef.current) {
        stopAll(true);
        deviceRef.current = null;
        modeRef.current = 'disconnected';
        setDeviceInfo(null);
        setMode('disconnected');
        setLastPacketHex('–');
        setMessage('The arm was unplugged. Plug it back in and tap Connect.');
      }
    };

    usb.addEventListener('disconnect', onDisconnect);
    usb
      .getDevices()
      .then((list) => {
        const known = list.find((d) => d.vendorId === VENDOR_ID);
        if (known && !deviceRef.current) {
          return openUsbDevice(known);
        }
        return undefined;
      })
      .catch(() => {});

    return () => {
      usb.removeEventListener('disconnect', onDisconnect);
    };
  }, [openUsbDevice, stopAll]);

  // Safety stop listeners: blur, pagehide, visibilitychange, Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') stopAll(false);
    };
    const onBlur = () => stopAll(false);
    const onPageHide = () => stopAll(true);
    const onVisibility = () => {
      if (document.hidden) stopAll(false);
    };

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('blur', onBlur);
    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [stopAll]);

  // Screen Wake Lock while connected on Android
  useEffect(() => {
    let cancelled = false;

    const acquire = async () => {
      if (!wakeLockEnabled || mode === 'disconnected' || document.hidden) return;
      if (!('wakeLock' in navigator)) return;
      try {
        const sentinel = await navigator.wakeLock.request('screen');
        if (cancelled) {
          await sentinel.release();
          return;
        }
        wakeLockSentinelRef.current = sentinel;
        setWakeLockActive(true);
        sentinel.addEventListener('release', () => {
          if (!cancelled) setWakeLockActive(false);
        });
      } catch {
        setWakeLockActive(false);
      }
    };

    const release = async () => {
      if (wakeLockSentinelRef.current) {
        try {
          await wakeLockSentinelRef.current.release();
        } catch {
          // ignore
        }
        wakeLockSentinelRef.current = null;
        setWakeLockActive(false);
      }
    };

    if (wakeLockEnabled && mode !== 'disconnected') {
      acquire();
    } else {
      release();
    }

    const onVisibility = () => {
      if (!document.hidden && wakeLockEnabled && modeRef.current !== 'disconnected') {
        acquire();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      release();
    };
  }, [mode, wakeLockEnabled]);

  // Kinematic pose animation & Gear-Guard hold timer loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      const b0 = stateRef.current[0];
      const b1 = stateRef.current[1];

      if (b0 !== 0 || b1 !== 0) {
        setPose((prev) => {
          let { baseDeg, shoulderDeg, elbowDeg, wristDeg, gripOpen } = prev;
          if (b1 & 0x02) baseDeg = Math.max(-135, baseDeg - 52 * dt);
          if (b1 & 0x01) baseDeg = Math.min(135, baseDeg + 52 * dt);

          if (b0 & 0x40) shoulderDeg = Math.max(-38, shoulderDeg - 28 * dt);
          if (b0 & 0x80) shoulderDeg = Math.min(44, shoulderDeg + 28 * dt);

          if (b0 & 0x10) elbowDeg = Math.max(-42, elbowDeg - 34 * dt);
          if (b0 & 0x20) elbowDeg = Math.min(48, elbowDeg + 34 * dt);

          if (b0 & 0x04) wristDeg = Math.max(-45, wristDeg - 44 * dt);
          if (b0 & 0x08) wristDeg = Math.min(45, wristDeg + 44 * dt);

          if (b0 & 0x02) gripOpen = Math.min(1, gripOpen + 0.85 * dt);
          if (b0 & 0x01) gripOpen = Math.max(0, gripOpen - 0.85 * dt);

          return { baseDeg, shoulderDeg, elbowDeg, wristDeg, gripOpen };
        });

        if (holdStartRef.current !== null && heldRef.current.size > 0) {
          const elapsed = ts - holdStartRef.current;
          setHoldElapsedMs(elapsed);
          if (gearGuardEnabledRef.current && elapsed >= GEAR_GUARD_LIMIT_MS) {
            stopAll(false);
            setNotice('Gear Guard stopped motors after 5.0s continuous hold to protect the arm’s gears.');
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [stopAll]);

  // Sequence Recorder Controls
  const startRecording = useCallback(() => {
    if (modeRef.current === 'disconnected') return;
    recordedStepsRef.current = [];
    setRecordedStepsCount(0);
    lastStepStateRef.current = [stateRef.current[0], stateRef.current[1], stateRef.current[2]];
    lastStepTimeRef.current = performance.now();
    isRecordingRef.current = true;
    setIsRecording(true);
    vibrate(15);
  }, [vibrate]);

  const stopRecording = useCallback(
    (name?: string): ArmSequence | null => {
      if (!isRecordingRef.current) return null;
      // Flush final active step if any
      commitRecordingStep([0, 0, stateRef.current[2]]);
      isRecordingRef.current = false;
      setIsRecording(false);
      stopAll(false);

      const steps = recordedStepsRef.current.filter(
        (s) => s.byte0 !== 0 || s.byte1 !== 0 || s.byte2 !== 0
      );
      if (steps.length === 0) {
        setRecordedStepsCount(0);
        return null;
      }

      const seq: ArmSequence = {
        id: `seq-${Date.now()}`,
        name: name?.trim() || `Routine ${customSequences.length + 1}`,
        steps,
      };
      setCustomSequences((prev) => [seq, ...prev]);
      setRecordedStepsCount(0);
      return seq;
    },
    [commitRecordingStep, customSequences.length, stopAll]
  );

  const deleteSequence = useCallback((id: string) => {
    setCustomSequences((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const playSequence = useCallback(
    async (seq: ArmSequence) => {
      const hasActiveMode = () => modeRef.current !== 'disconnected';
      if (!hasActiveMode()) return;
      stopAll(false);

      const abortToken = { aborted: false };
      playbackAbortRef.current = abortToken;
      setPlayingSequenceId(seq.id);

      for (let i = 0; i < seq.steps.length; i++) {
        if (abortToken.aborted || !hasActiveMode()) break;
        const step = seq.steps[i];
        setPlayingStepIndex(i);
        stateRef.current[0] = step.byte0;
        stateRef.current[1] = step.byte1;
        stateRef.current[2] = step.byte2;
        sendPacket();

        await new Promise<void>((resolve) => {
          const timer = window.setTimeout(resolve, step.durationMs);
          const checkAbort = window.setInterval(() => {
            if (abortToken.aborted) {
              window.clearTimeout(timer);
              window.clearInterval(checkAbort);
              resolve();
            }
          }, 30);
          window.setTimeout(() => window.clearInterval(checkAbort), step.durationMs + 20);
        });
      }

      if (!abortToken.aborted) {
        stateRef.current[0] = 0;
        stateRef.current[1] = 0;
        sendPacket();
        setPlayingSequenceId(null);
        setPlayingStepIndex(-1);
        vibrate([10, 40, 10]);
      }
    },
    [sendPacket, stopAll, vibrate]
  );

  const webUsbSupported = typeof navigator !== 'undefined' && 'usb' in navigator;

  return {
    mode,
    isConnected: mode !== 'disconnected',
    webUsbSupported,
    deviceInfo,
    heldKeys,
    packetBytes,
    lastPacketHex,
    ledOn,
    message,
    notice,
    pose,
    holdElapsedMs,
    gearGuardLimitMs: GEAR_GUARD_LIMIT_MS,
    hapticsEnabled,
    setHapticsEnabled,
    wakeLockEnabled,
    setWakeLockEnabled,
    wakeLockActive,
    gearGuardEnabled,
    setGearGuardEnabled,
    sequences: [...customSequences, ...BUILT_IN_SEQUENCES],
    isRecording,
    recordedStepsCount,
    playingSequenceId,
    playingStepIndex,
    connectUsb,
    disconnect,
    enablePracticeMode,
    pressKey,
    releaseKey,
    stopAll,
    resetPose,
    startRecording,
    stopRecording,
    deleteSequence,
    playSequence,
    clearMessage: () => setMessage(''),
    clearNotice: () => setNotice(''),
  };
}
