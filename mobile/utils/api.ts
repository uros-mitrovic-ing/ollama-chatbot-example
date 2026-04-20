import { Message } from '../store/chatStore';

interface StreamCallbacks {
  onToken: (text: string) => void;
  onComplete: (fullText: string) => void;
  onError: (error: Error) => void;
}

// Simple rate limiter
const rateLimit = {
  lastRequest: 0,
  count: 0,
  resetTime: Date.now(),
  minInterval: 500,
  maxPerMinute: 30,
};

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  return response.json();
}

export async function sendMessageStreaming(
  serverUrl: string,
  messages: Message[],
  callbacks: StreamCallbacks
): Promise<void> {
  try {
    const body = {
      messages: messages.map(({ role, content }) => ({ role, content })),
    };

    const data = await fetchJson<{ content: string }>(`${serverUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const content = data.content || '';
    callbacks.onToken(content);
    callbacks.onComplete(content);
  } catch (error) {
    callbacks.onError(error instanceof Error ? error : new Error(String(error)));
  }
}

export async function checkServerHealth(serverUrl: string): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(`${serverUrl}/health`, {
      signal: controller.signal,
    });

    clearTimeout(timeout);
    return response.ok;
  } catch {
    return false;
  }
}
