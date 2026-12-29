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
import { useLanguage } from "../context/LanguageContext";
import "./AiAdvisor.css";

const MAX_MESSAGE_LENGTH = 1500;

function AiAdvisor() {
  const { t } = useLanguage();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const suggestions = [t("ai.s1"), t("ai.s2"), t("ai.s3"), t("ai.s4")];

  // ახალი შეტყობინებისას სია ქვევით ჩამოდის
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  async function sendMessage(text) {
    if (loading) return;

    const clean = text.trim();

    if (clean.length < 2) {
      setError(t("errors.tooShort"));
      return;
    }

    if (clean.length > MAX_MESSAGE_LENGTH) {
      setError(t("errors.tooLong", { max: MAX_MESSAGE_LENGTH }));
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
          (err.response ? t("errors.aiFailed") : t("errors.network"))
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
          {t("common.backHome")}
        </Link>
      </header>

      <main className="ai-container">
        <div className="ai-heading">
          <span className="section-label">{t("ai.label")}</span>

          <h1>
            {t("ai.titlePre")}
            <span>{t("ai.titleBrand")}</span>
            {t("ai.titlePost")}
          </h1>

          <p>{t("ai.desc")}</p>
        </div>

        <section className="ai-chat">
          <div className="ai-chat-top">
            <div className="ai-chat-title">
              <div className="ai-avatar">
                <Sparkles size={18} />
              </div>
              <div>
                <strong>{t("ai.chatTitle")}</strong>
                <small>{t("ai.chatSub")}</small>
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
                {t("ai.newChat")}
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

                <h3>{t("ai.emptyTitle")}</h3>

                <p>{t("ai.emptyText")}</p>

                <div className="ai-suggestions">
                  {suggestions.map((item) => (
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
                  <span>{t("ai.thinking")}</span>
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
              placeholder={t("ai.placeholder")}
              rows={2}
              maxLength={MAX_MESSAGE_LENGTH}
              disabled={loading}
            />

            <div className="ai-form-bottom">
              <span className="ai-counter">
                {input.length}/{MAX_MESSAGE_LENGTH} • {t("ai.enterHint")}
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
                {t("ai.send")}
              </button>
            </div>
          </form>

          <p className="ai-disclaimer">{t("ai.disclaimer")}</p>
        </section>
      </main>
    </div>
  );
}

export default AiAdvisor;
