const LIVE_KEY = "dzw-px-web-v1";
const CHANNEL_NAME = "dzw-px-web";

export interface LiveMessage {
  reset?: boolean;
  storage?: boolean;
  t?: number;
}

let channel: BroadcastChannel | null = null;

function readRaw(): unknown | null {
  try {
    const raw = localStorage.getItem(LIVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function hasLive() {
  return readRaw() !== null;
}

export function loadLive<T>(): T | null {
  return readRaw() as T | null;
}

export function saveLive(data: unknown) {
  try {
    localStorage.setItem(LIVE_KEY, JSON.stringify({ ...data as object, t: Date.now() }));
  } catch {
    /* ignore quota */
  }
  try {
    channel?.postMessage({ t: Date.now() });
  } catch {
    /* ignore */
  }
}

export function resetLive() {
  try {
    localStorage.removeItem(LIVE_KEY);
  } catch {
    /* ignore */
  }
  try {
    channel?.postMessage({ reset: true });
  } catch {
    /* ignore */
  }
}

export function subscribeLive(listener: (message: LiveMessage) => void) {
  try {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (event: MessageEvent) => listener((event.data || {}) as LiveMessage);
  } catch {
    channel = null;
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key !== LIVE_KEY) return;
    listener(event.newValue ? { storage: true } : { reset: true });
  };
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("storage", onStorage);
    try {
      channel?.close();
    } catch {
      /* ignore */
    }
    channel = null;
  };
}
