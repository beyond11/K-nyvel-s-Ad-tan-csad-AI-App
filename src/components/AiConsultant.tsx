import { useState, useRef, useEffect } from "react";
import { Message } from "../types";
import { Sparkles, Send, Bot, User, RefreshCw, HelpCircle, AlertOctagon, Check, ArrowRight } from "lucide-react";

const SUGGESTED_PROMPTS = [
  "Hogyan működik az átalányadó és a költséghányad?",
  "Milyen adókedvezmények járnak 25 év alattiaknak?",
  "Mik az új KATA szabályai és kik választhatják?",
  "Hogyan könyveljük le az anyagvásárlást?"
];

export default function AiConsultant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "m-welcome",
      role: "assistant",
      content: "Üdvözlöm! Én egy okleveles mérlegképes könyvelő és adótanácsadó AI asszisztens vagyok. Miben segíthetek ma? Kérdezhet egyéni vállalkozás elindításáról, adókülönbségekről, könyvelési vagy kontírozási tételekről is!",
      timestamp: new Date().toLocaleTimeString("hu-HU", { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState("");

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    setErrorText("");
    const userMsg: Message = {
      id: "m-" + Date.now(),
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString("hu-HU", { hour: "2-digit", minute: "2-digit" })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setLoading(true);

    try {
      // API call to Express endpoint that hosts the Gemini call
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          // Include previous messages context
          messages: [...messages, userMsg].map((m) => ({
            role: m.role,
            content: m.content
          }))
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Hiba történt az AI-hoz való kapcsolódás során.");
      }

      const data = await response.json();
      const assistantMsg: Message = {
        id: "m-resp-" + Date.now(),
        role: "assistant",
        content: data.text,
        timestamp: new Date().toLocaleTimeString("hu-HU", { hour: "2-digit", minute: "2-digit" })
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "A szerver jelenleg nem elérhető. Kérjük, győződjön meg arról, hogy megadta a GEMINI_API_KEY kulcsot!");
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: any) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  const clearChat = () => {
    setMessages([
      {
        id: "m-welcome",
        role: "assistant",
        content: "Üdvözlöm! Én egy okleveles mérlegképes könyvelő és adótanácsadó AI asszisztens vagyok. Miben segíthetek ma? Kérdezhet egyéni vállalkozás elindításáról, adókülönbségekről, könyvelési vagy kontírozási tételekről is!",
        timestamp: new Date().toLocaleTimeString("hu-HU", { hour: "2-digit", minute: "2-digit" })
      }
    ]);
    setErrorText("");
  };

  // Safe custom formatter for Markdown outputs returning structured JSX
  const renderFormattedMessage = (text: string) => {
    return text.split("\n").map((line, linIdx) => {
      let activeLine = line.trim();
      if (!activeLine) {
        return <div key={linIdx} className="h-2" />;
      }

      // Check for bullet list item
      if (activeLine.startsWith("- ") || activeLine.startsWith("* ")) {
        const cleanText = activeLine.substring(2);
        return (
          <div key={linIdx} className="flex items-start gap-1.5 pl-3 border-l-2 border-slate-700 mt-1 mb-1 font-sans text-xs text-slate-200 leading-relaxed">
            <span className="text-indigo-400 font-bold select-none shrink-0">•</span>
            <span dangerouslySetInnerHTML={{
              __html: cleanText
                .replace(/\*\*(.*?)\*\*/g, "<strong class='font-bold text-white'>$1</strong>")
                .replace(/\*(.*?)\*/g, "<em>$1</em>")
            }} />
          </div>
        );
      }

      // Standard paragraphs
      return (
        <p key={linIdx} className="text-xs text-slate-200 leading-relaxed font-sans py-0.5" dangerouslySetInnerHTML={{
          __html: line
            .replace(/\*\*(.*?)\*\*/g, "<strong class='font-semibold text-white'>$1</strong>")
            .replace(/\*(.*?)\*/g, "<em>$1</em>")
        }} />
      );
    });
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-xl max-w-4xl mx-auto flex flex-col h-[600px]" id="ai-consultant-card">
      {/* Header */}
      <div className="bg-slate-900/80 border-b border-slate-800/80 p-4 shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl">
            <Bot className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-bold text-white">Magyar Szakmai AI Adótanácsadó</h2>
              <span className="text-[9px] font-bold bg-indigo-500/20 text-indigo-400 py-0.5 px-2 rounded-full uppercase border border-indigo-500/10">Gemini 3.5</span>
            </div>
            <p className="text-[11px] text-slate-400">Jogszabálykövető, bér- és könyvelési szakértő tanácsadás</p>
          </div>
        </div>

        <button
          onClick={clearChat}
          type="button"
          className="text-[10px] font-bold text-slate-400 hover:text-white flex items-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-slate-800 transition-all cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Törlés
        </button>
      </div>

      {/* Üzenetváltások törzse */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.map((m) => {
          const isAssistant = m.role === "assistant";
          return (
            <div
              key={m.id}
              className={`flex gap-3 max-w-[85%] ${
                isAssistant ? "justify-start mr-auto" : "justify-end ml-auto flex-row-reverse"
              }`}
            >
              <div className={`p-2.5 rounded-xl shrink-0 self-start ${
                isAssistant 
                  ? "bg-slate-900 border border-slate-800 text-indigo-400" 
                  : "bg-indigo-600 text-white"
              }`}>
                {isAssistant ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              <div className={`p-4 rounded-2xl space-y-1 ${
                isAssistant 
                  ? "bg-slate-900/60 border border-slate-800 text-slate-100" 
                  : "bg-indigo-500/10 border border-indigo-500/10 text-slate-100"
              }`}>
                {renderFormattedMessage(m.content)}
                <span className="block text-[9px] text-slate-500 text-right mt-1.5 font-mono">{m.timestamp}</span>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-3 max-w-[80%] justify-start mr-auto items-center">
            <div className="p-2.5 bg-slate-900 border border-slate-800 text-indigo-400 rounded-xl shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-900/40 border border-slate-800 py-3.5 px-5 rounded-2xl text-xs text-slate-400 flex items-center gap-2 font-medium">
              <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
              <span>Gondolkodom, egyeztetem a jogszabályokat...</span>
            </div>
          </div>
        )}

        {errorText && (
          <div className="p-4 bg-rose-950/40 border border-rose-900/60 text-xs text-rose-300 rounded-2xl flex gap-3 max-w-2xl mx-auto">
            <AlertOctagon className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-rose-400 font-bold mb-0.5">Kapcsolódási Hiba</strong>
              <p className="leading-relaxed">{errorText}</p>
              <span className="block text-[10px] text-rose-400/80 mt-1">
                Kérjük, adja meg a <strong>GEMINI_API_KEY</strong>-t a webalkalmazás <strong>Settings &gt; Secrets</strong> panelén!
              </span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggested prompts footer */}
      {messages.length === 1 && (
        <div className="p-3 bg-slate-900/30 border-t border-slate-800/50 shrink-0">
          <span className="block text-[10px] text-slate-400 uppercase tracking-wider font-bold mb-2 pl-1 flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5 text-indigo-400" /> Javasolt kérdések az induláshoz:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {SUGGESTED_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="text-[11px] text-left text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-850 border border-slate-800/80 hover:border-indigo-500/30 p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-between"
              >
                <span>{prompt}</span>
                <ArrowRight className="w-3.5 h-3.5 text-indigo-400 opacity-50 block shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form és disclaimerek */}
      <div className="p-4 border-t border-slate-800 shrink-0 bg-slate-950">
        <form onSubmit={handleFormSubmit} className="flex gap-2">
          <input
            type="text"
            required
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Kérdezzen az adókulcsokról, járulékokról, áfa-mentességről..."
            className="flex-1 text-xs border border-slate-800 bg-slate-900/80 text-white rounded-xl py-3 px-4 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || loading}
            className="p-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white rounded-xl shadow-md transition-colors shrink-0 flex items-center justify-center cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <span className="block text-[9px] text-slate-500 mt-2 text-center leading-normal">
          <strong>Fontos felelősségkizárás:</strong> Ez az asszisztens adózási és könyvelési tájékoztató jellegű beszélgetéseket folytat a hatályos magyar jogszabályok alapján, de nem helyettesíti a hivatalos mérlegképes könyvelői ellenőrzést.
        </span>
      </div>
    </div>
  );
}
