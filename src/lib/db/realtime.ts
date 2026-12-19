type RealtimeEvent = {
  channel: 'vendors' | 'products' | 'architects' | 'rates' | 'projects' | 'leads';
  action: 'insert' | 'update' | 'delete';
  timestamp: string;
  payload?: Record<string, unknown>;
};

type Subscriber = (event: RealtimeEvent) => void;

const globalForRealtime = globalThis as unknown as {
  __arbRealtimeSubscribers?: Set<Subscriber>;
};

const subscribers =
  globalForRealtime.__arbRealtimeSubscribers ?? new Set<Subscriber>();

if (!globalForRealtime.__arbRealtimeSubscribers) {
  globalForRealtime.__arbRealtimeSubscribers = subscribers;
}

export function emitRealtimeEvent(
  channel: RealtimeEvent['channel'],
  action: RealtimeEvent['action'],
  payload?: Record<string, unknown>
) {
  const event: RealtimeEvent = {
    channel,
    action,
    timestamp: new Date().toISOString(),
    payload,
  };
  for (const sub of subscribers) {
    try {
      sub(event);
    } catch {
      // Ignore disconnected listener
    }
  }
}

export function subscribeRealtime(listener: Subscriber): () => void {
  subscribers.add(listener);
  return () => {
    subscribers.delete(listener);
  };
}
