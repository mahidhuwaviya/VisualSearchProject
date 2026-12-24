/**
 * AI chat SSE streaming.
 *
 * The /chat/ai/stream endpoint returns a Server-Sent Events stream — NOT
 * JSON. Each event arrives as `data: <chunk>\n\n` with `data: [DONE]\n\n`
 * as the terminator. Newlines inside chunks are escaped as "\\n". If the AI
 * service fails, the stream ends with `event: error\ndata: <message>\n\n`
 * instead, which is reported through onError.
 *
 * We use fetch directly (not axios) because axios can't stream the response
 * body in the browser.
 */
import { apiBaseURL } from "@/lib/api-client";
import type { ApiChatMessage } from "@/lib/api-types";

export type StreamCallbacks = {
  onChunk: (text: string) => void;
  onDone: () => void;
  onError?: (err: Error) => void;
};

/**
 * Open a streaming connection to /api/v1/chat/ai/stream.
 * Returns an AbortController so the caller can cancel mid-stream.
 */
export function streamAIChat(
  messages: ApiChatMessage[],
  cb: StreamCallbacks,
): AbortController {
  const ctrl = new AbortController();

  (async () => {
    try {
      const res = await fetch(`${apiBaseURL}/api/v1/chat/ai/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ messages }),
        signal: ctrl.signal,
      });

      if (!res.ok || !res.body) {
        // Try to extract the FastAPI `detail` from the error response body.
        let detail = `Request failed (HTTP ${res.status})`;
        try {
          const errBody = await res.json() as { detail?: string };
          if (errBody.detail) detail = errBody.detail;
        } catch { /* ignore parse failures */ }
        cb.onError?.(new Error(detail));
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        // Per contract: events separated by blank line ("\n\n").
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const evt of events) {
          // The backend ends a failed stream with "event: error\ndata: <message>".
          if (evt.startsWith("event: error")) {
            const dataLine = evt.split("\n").find((line) => line.startsWith("data: "));
            cb.onError?.(new Error(dataLine?.slice(6) || "AI service error. Please try again."));
            return;
          }
          if (!evt.startsWith("data: ")) continue;
          const payload = evt.slice(6);
          if (payload === "[DONE]") {
            cb.onDone();
            return;
          }
          // Backend escapes real newlines as the literal "\n" in the wire.
          cb.onChunk(payload.replace(/\\n/g, "\n"));
        }
      }
      cb.onDone();
    } catch (err) {
      if ((err as { name?: string }).name === "AbortError") return;
      cb.onError?.(err as Error);
    }
  })();

  return ctrl;
}
