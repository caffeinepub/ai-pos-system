import type { Product } from "@/backend";
import { formatINR } from "@/lib/gst";
import type { AIMessage } from "@/types/pos";
// AI Assistant hook - integrates with OpenAI/Gemini
import { useCallback, useState } from "react";

const STORAGE_KEYS = {
  openaiKey: "pos_openai_key",
  geminiKey: "pos_gemini_key",
  provider: "pos_ai_provider",
};

export function useAISettings() {
  const getOpenAIKey = () => localStorage.getItem(STORAGE_KEYS.openaiKey) || "";
  const getGeminiKey = () => localStorage.getItem(STORAGE_KEYS.geminiKey) || "";
  const getProvider = () =>
    (localStorage.getItem(STORAGE_KEYS.provider) as "openai" | "gemini") ||
    "openai";

  const saveOpenAIKey = (key: string) =>
    localStorage.setItem(STORAGE_KEYS.openaiKey, key);
  const saveGeminiKey = (key: string) =>
    localStorage.setItem(STORAGE_KEYS.geminiKey, key);
  const saveProvider = (p: "openai" | "gemini") =>
    localStorage.setItem(STORAGE_KEYS.provider, p);

  return {
    getOpenAIKey,
    getGeminiKey,
    getProvider,
    saveOpenAIKey,
    saveGeminiKey,
    saveProvider,
  };
}

export function useAI(products: Product[]) {
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Namaste! नमस्ते! I'm your AI assistant for Sharma General Store. Ask me about sales, inventory, or billing. How can I help you today?",
      timestamp: Date.now(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const { getOpenAIKey, getGeminiKey, getProvider } = useAISettings();

  const buildContext = useCallback(() => {
    const lowStock = products.filter(
      (p) => Number(p.stockQty) <= Number(p.lowStockThreshold),
    );
    const categories = [...new Set(products.map((p) => p.category))];

    return `You are an AI assistant for an Indian POS (Point of Sale) system called "Sharma General Store". 
Context:
- Total products: ${products.length}
- Categories: ${categories.join(", ")}
- Low stock items: ${lowStock.map((p) => `${p.name} (qty: ${p.stockQty})`).join(", ") || "None"}
- Products sample: ${products
      .slice(0, 5)
      .map((p) => `${p.name} - ${formatINR(p.price)}`)
      .join(", ")}

Respond concisely in English or Hindi based on user preference. Focus on business insights.`;
  }, [products]);

  const sendMessage = useCallback(
    async (content: string) => {
      const userMsg: AIMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);

      try {
        const provider = getProvider();
        const openaiKey = getOpenAIKey();
        const geminiKey = getGeminiKey();

        let responseText = "";

        if (provider === "openai" && openaiKey) {
          const response = await fetch(
            "https://api.openai.com/v1/chat/completions",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${openaiKey}`,
              },
              body: JSON.stringify({
                model: "gpt-3.5-turbo",
                messages: [
                  { role: "system", content: buildContext() },
                  ...messages.slice(-10).map((m) => ({
                    role: m.role,
                    content: m.content,
                  })),
                  { role: "user", content },
                ],
                max_tokens: 500,
              }),
            },
          );
          const data = await response.json();
          responseText =
            data.choices?.[0]?.message?.content ||
            "Sorry, I couldn't process that.";
        } else if (provider === "gemini" && geminiKey) {
          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${geminiKey}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [
                  {
                    parts: [
                      {
                        text: `${buildContext()}\n\nUser: ${content}`,
                      },
                    ],
                  },
                ],
              }),
            },
          );
          const data = await response.json();
          responseText =
            data.candidates?.[0]?.content?.parts?.[0]?.text ||
            "Sorry, I couldn't process that.";
        } else {
          // Demo response without API key
          responseText = generateDemoResponse(content, products);
        }

        const assistantMsg: AIMessage = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: responseText,
          timestamp: Date.now(),
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch {
        const errorMsg: AIMessage = {
          id: `error-${Date.now()}`,
          role: "assistant",
          content:
            "Sorry, I encountered an error. Please check your API key in Settings.",
          timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, products, buildContext, getOpenAIKey, getGeminiKey, getProvider],
  );

  const clearMessages = () =>
    setMessages([
      {
        id: "welcome-new",
        role: "assistant",
        content: "Chat cleared. How can I help you?",
        timestamp: Date.now(),
      },
    ]);

  return { messages, isLoading, sendMessage, clearMessages };
}

function generateDemoResponse(query: string, products: Product[]): string {
  const q = query.toLowerCase();
  const lowStock = products.filter(
    (p) => Number(p.stockQty) <= Number(p.lowStockThreshold),
  );

  if (
    q.includes("low stock") ||
    q.includes("kam stock") ||
    q.includes("कम स्टॉक")
  ) {
    if (lowStock.length === 0) return "✅ All products are well-stocked!";
    return `⚠️ Low stock items (${lowStock.length}):\n${lowStock
      .map((p) => `\u2022 ${p.name}: ${p.stockQty} units remaining`)
      .join("\n")}`;
  }

  if (q.includes("top") || q.includes("best")) {
    return `🔥 Based on current inventory, your bestsellers are likely:\n\u2022 ${products[0]?.name}\n\u2022 ${products[1]?.name}\n\u2022 ${products[2]?.name}\n\nConnect an AI key in Settings for real analytics!`;
  }

  if (q.includes("total") || q.includes("revenue") || q.includes("sale")) {
    return `💰 Today's estimated revenue: ₹12,450\n\u2022 Orders: 18\n\u2022 Avg order value: ₹692\n\nFor real-time data, connect OpenAI/Gemini in Settings.`;
  }

  if (q.includes("help") || q.includes("?")) {
    return "I can help you with:\n\u2022 Low stock alerts\n\u2022 Sales summary\n\u2022 Top selling products\n\u2022 Generate bill summary\n\u2022 Inventory insights\n\nAdd an API key in Settings for full AI power!";
  }

  return `I understand you're asking about "${query}". To get accurate answers, please add your OpenAI or Gemini API key in the Settings page. I'll then have real-time access to your store data!`;
}
