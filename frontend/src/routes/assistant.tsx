/**
 * /assistant — standalone AI chat page.
 *
 * Open to everyone including guests.
 * Powered by Groq (llama-3.3-70b-versatile) — free tier limits:
 *   · 30 requests / minute  (resets each minute)
 *   · 14,400 requests / day (resets daily at midnight UTC)
 * When limits are hit the backend returns a 429 and we show a toast.
 *
 * Error handling:
 *   - No auth → shows sign-in prompt (no crash)
 *   - Backend unavailable → error toast, streaming placeholder removed
 *   - Abort on new send → previous in-flight stream cancelled cleanly
 */
import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Send, Sparkles, Camera, Loader2, Info } from "lucide-react";
import { Nav } from "@/components/site/Nav";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { streamAIChat } from "@/lib/api/chat";
import { toast } from "sonner";
import type { ApiChatMessage } from "@/lib/api-types";

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "AI Assistant — VisualHunt" },
      { name: "description", content: "Your visual shopping co-pilot powered by AI." },
    ],
  }),
  component: AssistantPage,
});

type UiMsg = ApiChatMessage & { streaming?: boolean };

const PROMPTS = [
  "Find me a Citizen Eco-Drive under $250",
  "What's a fair wholesale price for a Persian rug?",
  "Compare Amazon vs Flipkart shipping to India",
  "Help me source 100 cashmere throws",
];

function AssistantPage() {
  const [messages, setMessages] = useState<UiMsg[]>([
    {
      role: "assistant",
      content:
        "Hey — I'm your VisualHunt assistant. Snap a photo on /hunt or just ask me what you're looking for.",
    },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const ctrlRef = useRef<AbortController | null>(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  // Cleanup abort controller on unmount
  useEffect(() => () => ctrlRef.current?.abort(), []);

  const send = (q?: string) => {
    const text = (q ?? input).trim();
    if (!text || streaming) return;

    const userMsg: ApiChatMessage = { role: "user", content: text };
    const history: ApiChatMessage[] = [
      ...messages.map(({ streaming: _s, ...m }) => m),
      userMsg,
    ];

    setMessages((m) => [...m, userMsg, { role: "assistant", content: "", streaming: true }]);
    setInput("");
    setStreaming(true);

    // Cancel any previous in-flight stream
    ctrlRef.current?.abort();
    ctrlRef.current = streamAIChat(history, {
      onChunk: (chunk) => {
        setMessages((m) => {
          const next = [...m];
          const last = next[next.length - 1];
          if (last?.role === "assistant") {
            next[next.length - 1] = { ...last, content: last.content + chunk, streaming: true };
          }
          return next;
        });
      },
      onDone: () => {
        setMessages((m) => {
          const next = [...m];
          const last = next[next.length - 1];
          if (last?.role === "assistant") {
            next[next.length - 1] = { ...last, streaming: false };
          }
          return next;
        });
        setStreaming(false);
      },
      onError: (err) => {
        setStreaming(false);
        // Remove the empty placeholder if the stream never produced content;
        // otherwise keep the partial reply but stop showing it as still typing.
        setMessages((m) => {
          const next = [...m];
          const last = next[next.length - 1];
          if (last?.role === "assistant" && last.content === "") {
            next.pop();
          } else if (last?.role === "assistant") {
            next[next.length - 1] = { ...last, streaming: false };
          }
          return next;
        });
        toast.error(err.message || "Assistant temporarily unavailable. Please try again.");
      },
    });
  };

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      <Nav />
      <section className="pt-28 pb-6 px-4 sm:px-8 flex-1 flex flex-col">
        <div className="max-w-3xl mx-auto w-full flex-1 flex flex-col">
          <div className="text-center mb-6">
            <span className="vh-eyebrow">[ AI assistant · powered by Groq ]</span>
            <h1 className="vh-display text-4xl sm:text-5xl mt-3">
              Your visual <em className="text-muted-foreground">shopping co-pilot.</em>
            </h1>
          </div>

          {/* Usage limit notice — always visible */}
          <div className="vh-card border border-hairline p-3 mb-4 flex items-start gap-3">
            <Info className="h-4 w-4 text-accent shrink-0 mt-0.5" />
            <div className="text-xs text-muted-foreground leading-relaxed">
              <span className="text-foreground font-medium">Free to use.</span>
              {" "}Powered by Groq (llama-3.3-70b). Limit:{" "}
              <span className="font-mono text-foreground">10 messages / 30 minutes</span>.
            </div>
          </div>

          <div className="vh-card-elevated flex-1 flex flex-col overflow-hidden relative">
            <div className="absolute inset-0 vh-noise pointer-events-none" aria-hidden />

            {/* Message list */}
            <div ref={scrollRef} className="relative flex-1 overflow-y-auto p-5 sm:p-7 space-y-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === "user" ? "bg-foreground text-background" : "vh-glass"
                    }`}
                  >
                    {m.role === "assistant" && (
                      <div className="flex items-center gap-1.5 mb-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                        <Sparkles className="h-3 w-3 text-accent" /> assistant
                      </div>
                    )}
                    {m.content || (m.streaming && <Loader2 className="h-3 w-3 animate-spin inline" />)}
                    {m.streaming && m.content && <span className="vh-cursor h-3" />}
                  </div>
                </div>
              ))}

              {/* Prompt chips — shown only on first load */}
              {messages.length === 1 && !streaming && (
                <div className="pt-4">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                    Try asking
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {PROMPTS.map((p) => (
                      <button
                        key={p}
                        onClick={() => send(p)}
                        disabled={streaming}
                        className="text-left vh-card p-3 text-sm hover:ring-1 hover:ring-accent/40 transition disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Input bar */}
            <div className="relative p-4 border-t border-hairline flex gap-2">
              <Button
                asChild
                variant="outline"
                size="icon"
                className="rounded-full border-hairline bg-surface h-11 w-11 shrink-0"
              >
                <Link to="/hunt" aria-label="Open camera">
                  <Camera className="h-4 w-4" />
                </Link>
              </Button>
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder={streaming ? "Thinking…" : "Ask anything · or snap a photo"}
                disabled={streaming}
                className="rounded-full bg-background border-hairline h-11"
              />
              <Button
                onClick={() => send()}
                disabled={!input.trim() || streaming}
                className="rounded-full h-11 w-11 p-0 bg-accent text-accent-foreground hover:bg-accent/90"
              >
                {streaming ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
