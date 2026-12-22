import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  ArrowLeft,
  Sparkles,
  Send,
  Bot,
  User,
  Loader2,
  AlertCircle,
  Trash2,
} from "lucide-react";

import api from "../api/axios";
import "./AiAdvisor.css";

const MAX_MESSAGE_LENGTH = 1500;

const SUGGESTIONS = [
  "სკოლაში დამცინიან. რა ვქნა?",
  "ინტერნეტში მემუქრებიან, როგორ მოვიქცე?",
  "როგორ დაველაპარაკო მასწავლებელს ბულინგის შესახებ?",
  "მეგობარს ბულინგს უკეთებენ. როგორ დავეხმარო?",
];

function AiAdvisor() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // ახალი შეტყობინებისას სია ქვევით ჩამოდის
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  async function sendMessage(text) {
    if (loading) return;

    const clean = text.trim();

    if (clean.length < 2) {
      setError("დაწერე ცოტა მეტი — მინიმუმ 2 სიმბოლო.");
      return;
    }

    if (clean.length > MAX_MESSAGE_LENGTH) {
      setError(
        `შეტყობინება ძალიან გრძელია (მაქსიმუმ ${MAX_MESSAGE_LENGTH} სიმბოლო).`
      );
      return;
    }

    // ისტორია: ბოლო 10 შეტყობინება (მხოლოდ წარმატებული საუბრები)
    const history = messages.slice(-10).map((item) => ({
      role: item.role,
      text: item.text,
    }));

    setError("");
    setInput("");
    setLoading(true);
    setMessages((prev) => [...prev, { role: "user", text: clean }]);

    try {
      const { data } = await api.post("/ai/advice", {
        message: clean,
        history,
      });

      setMessages((prev) => [
        ...prev,
        { role: "model", text: data.reply || "..." },
      ]);
    } catch (err) {
      // მოთხოვნა ვერ შესრულდა — ტექსტს უკან ვაბრუნებთ ინფუთში, რომ ხელახლა გაგზავნო
      setMessages((prev) => prev.slice(0, -1));
      setInput(clean);

      setError(
        err.response?.data?.message ||
          (err.response
            ? "AI მრჩეველმა ვერ უპასუხა. სცადე თავიდან."
            : "სერვერთან დაკავშირება ვერ მოხერხდა. შეამოწმე ინტერნეტი და სცადე თავიდან.")
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;
    sendMessage(input);
  }

  function clearChat() {
    setMessages([]);
    setError("");
    setInput("");
    inputRef.current?.focus();
  }

  return (
    <div className="ai-page">
      <header className="ai-header">
        <Link to="/" className="brand">
          <div className="brand-icon">
            <ShieldCheck size={24} />
          </div>
          SafeSchool<span className="brand-ai">.AI</span>
        </Link>

        <Link to="/" className="ai-back">
          <ArrowLeft size={17} />
          მთავარზე დაბრუნება
        </Link>
      </header>

      <main className="ai-container">
        <div className="ai-heading">
          <span className="section-label">AI HELPER</span>

          <h1>
            ჰკითხე <span>SafeSchool AI</span>-ს
          </h1>

          <p>
            მოგვიყევი, რა გაწუხებს ან რა გინდა იცოდე ბულინგის შესახებ — AI
            მოგცემს მარტივ, პრაქტიკულ რჩევებს ქართულად.
          </p>
        </div>

        <section className="ai-chat">
          <div className="ai-chat-top">
            <div className="ai-chat-title">
              <div className="ai-avatar">
                <Sparkles size={18} />
              </div>
              <div>
                <strong>AI მრჩეველი</strong>
                <small>ბულინგის პრევენციის ასისტენტი</small>
              </div>
            </div>

            {messages.length > 0 && (
              <button
                type="button"
                className="ai-clear"
                onClick={clearChat}
                disabled={loading}
              >
                <Trash2 size={15} />
                ახალი საუბარი
              </button>
            )}
          </div>

          <div className="ai-messages" aria-live="polite">
            {/* EMPTY STATE */}
            {messages.length === 0 && !loading ? (
              <div className="ai-empty">
                <div className="ai-empty-icon">
                  <Bot size={30} />
                </div>

                <h3>როგორ შემიძლია დაგეხმარო?</h3>

                <p>
                  აირჩიე მაგალითი ან დაწერე შენი კითხვა ქვემოთ.
                </p>

                <div className="ai-suggestions">
                  {SUGGESTIONS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className="ai-suggestion"
                      onClick={() => sendMessage(item)}
                      disabled={loading}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, index) => (
                <div
                  key={index}
                  className={`ai-message ${msg.role === "user" ? "user" : "model"}`}
                >
                  <div className="ai-message-avatar">
                    {msg.role === "user" ? (
                      <User size={16} />
                    ) : (
                      <Sparkles size={16} />
                    )}
                  </div>

                  <div className="ai-bubble">{msg.text}</div>
                </div>
              ))
            )}

            {/* LOADING — AI პასუხს ელოდება */}
            {loading && (
              <div className="ai-message model">
                <div className="ai-message-avatar">
                  <Sparkles size={16} />
                </div>

                <div className="ai-bubble ai-typing">
                  <Loader2 className="ai-spin" size={16} />
                  <span>AI ფიქრობს...</span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* ERROR */}
          {error && (
            <div className="ai-error" role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          <form className="ai-form" onSubmit={handleSubmit}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (error) setError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder="მაგალითად: სკოლაში ერთი ბიჭი მცინის და არ ვიცი რა ვქნა..."
              rows={2}
              maxLength={MAX_MESSAGE_LENGTH}
              disabled={loading}
            />

            <div className="ai-form-bottom">
              <span className="ai-counter">
                {input.length}/{MAX_MESSAGE_LENGTH} • Enter — გაგზავნა
              </span>

              <button
                type="submit"
                className="ai-send"
                disabled={loading || !input.trim()}
              >
                {loading ? (
                  <Loader2 className="ai-spin" size={17} />
                ) : (
                  <Send size={17} />
                )}
                გაგზავნა
              </button>
            </div>
          </form>

          <p className="ai-disclaimer">
            AI პასუხები მხოლოდ მხარდაჭერისთვისაა და არ ცვლის ფსიქოლოგს, ექიმს
            ან მასწავლებელს. თუ საფრთხეში ხარ — დარეკე 112-ზე.
          </p>
        </section>
      </main>
    </div>
  );
}

export default AiAdvisor;