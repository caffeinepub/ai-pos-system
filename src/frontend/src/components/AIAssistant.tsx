import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { AIMessage } from "@/types/pos";
import { Loader2, Mic, MicOff, Send, Sparkles, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const QUICK_PROMPTS = [
  "Show low stock items",
  "Today's top products",
  "Generate bill summary",
  "Revenue this week",
];

interface AIAssistantProps {
  messages: AIMessage[];
  isLoading: boolean;
  onSend: (msg: string) => void;
  onClear: () => void;
  onClose: () => void;
}

export function AIAssistant({
  messages,
  isLoading,
  onSend,
  onClear,
  onClose,
}: AIAssistantProps) {
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const messagesLength = messages.length;

  // biome-ignore lint/correctness/useExhaustiveDependencies: messagesLength triggers scroll, not state
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messagesLength]);

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    onSend(input.trim());
    setInput("");
  };

  const toggleVoice = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    type SpeechRecAPI = {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      start(): void;
      stop(): void;
      onresult:
        | ((e: {
            results: ArrayLike<ArrayLike<{ transcript: string }>>;
          }) => void)
        | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
    };
    type SpeechCtor = new () => SpeechRecAPI;
    const winSpeech = window as typeof window & {
      SpeechRecognition?: SpeechCtor;
      webkitSpeechRecognition?: SpeechCtor;
    };
    const SpeechRec =
      winSpeech.SpeechRecognition || winSpeech.webkitSpeechRecognition;

    if (!SpeechRec) {
      alert("Voice input not supported in this browser");
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsRecording(false);
    };

    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);

    recognition.start();
    recognitionRef.current = recognition;
    setIsRecording(true);
  };

  return (
    <div className="flex flex-col h-full bg-card" data-ocid="ai.panel">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">AI Assistant</h2>
          <Badge variant="secondary" className="text-[10px]">
            Beta
          </Badge>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={onClear}
            title="Clear chat"
            data-ocid="ai.clear.button"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            data-ocid="ai.close.button"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Quick prompts */}
      <div className="p-2 border-b border-border">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              type="button"
              key={prompt}
              onClick={() => onSend(prompt)}
              disabled={isLoading}
              className="text-[11px] px-2 py-1 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors font-medium"
              data-ocid="ai.quick_prompt.button"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-3" ref={scrollRef}>
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground rounded-br-sm"
                    : "bg-muted text-foreground rounded-bl-sm"
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
                <p className="text-[10px] mt-1 opacity-60">
                  {new Date(msg.timestamp).toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start" data-ocid="ai.loading_state">
              <div className="bg-muted rounded-xl px-3 py-2">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-3 border-t border-border">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder="Ask in English or Hindi... हिंदी में पूछें"
            disabled={isLoading}
            className="flex-1 text-sm"
            data-ocid="ai.message.input"
          />
          <Button
            variant={isRecording ? "destructive" : "outline"}
            size="icon"
            onClick={toggleVoice}
            title={isRecording ? "Stop recording" : "Voice input"}
            data-ocid="ai.voice.button"
          >
            {isRecording ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </Button>
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            data-ocid="ai.send.button"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-[10px] text-muted-foreground mt-1.5 text-center">
          Add API key in Settings for full AI features
        </p>
      </div>
    </div>
  );
}
