import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck, Mail, Lock, User, ArrowRight, Heart } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import "./Login.css";

function Login() {
  const { register, login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const [isRegister, setIsRegister] = useState(true);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

    if (message) setMessage("");
  }

  function switchTab(registerMode) {
    setIsRegister(registerMode);
    setMessage("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;

    if (isRegister && form.name.trim().length < 2) {
      setMessage(t("errors.nameMin"));
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setMessage(t("errors.emailInvalid"));
      return;
    }

    if (form.password.length < 8) {
      setMessage(t("errors.passwordMin"));
      return;
    }

    setMessage("");
    setLoading(true);

    try {
      if (isRegister) {
        await register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        });
      } else {
        await login({
          email: form.email.trim(),
          password: form.password,
        });
      }

      // წარმატება — მომხმარებელი გადადის მთავარ გვერდზე
      navigate(from, { replace: true });
    } catch (error) {
      if (error.response) {
        setMessage(error.response.data?.message || t("errors.generic"));
      } else {
        setMessage(t("errors.network"));
      }

      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <header className="login-header">
        <Link to="/" className="brand">
          <div className="brand-icon">
            <ShieldCheck size={24} />
          </div>
          SafeSchool<span className="brand-ai">.AI</span>
        </Link>

        <Link to="/" className="login-back">
          {t("common.backHome")}
        </Link>
      </header>

      <main className="login-main">
        <div className="login-card">
          <div className="login-icon">
            <Heart size={30} />
          </div>

          <span className="section-label">{t("login.welcome")}</span>

          <h1>
            {isRegister ? t("login.titleRegister") : t("login.titleLogin")}
          </h1>

          <p className="login-subtitle">
            {isRegister ? t("login.subRegister") : t("login.subLogin")}
          </p>

          <div className="login-tabs">
            <button
              type="button"
              className={isRegister ? "active" : ""}
              onClick={() => switchTab(true)}
            >
              {t("login.tabRegister")}
            </button>

            <button
              type="button"
              className={!isRegister ? "active" : ""}
              onClick={() => switchTab(false)}
            >
              {t("login.tabLogin")}
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <div className="login-field">
                <label>{t("login.name")}</label>

                <div className="login-input">
                  <User size={18} />

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder={t("login.namePlaceholder")}
                    required
                  />
                </div>
              </div>
            )}

            <div className="login-field">
              <label>{t("login.email")}</label>

              <div className="login-input">
                <Mail size={18} />

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="example@email.com"
                  required
                />
              </div>
            </div>

            <div className="login-field">
              <label>{t("login.password")}</label>

              <div className="login-input">
                <Lock size={18} />

                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder={t("login.passwordPlaceholder")}
                  minLength={8}
                  required
                />
              </div>
            </div>

            {message && (
              <div className="login-message error" role="alert">
                {message}
              </div>
            )}

            <button className="login-submit" type="submit" disabled={loading}>
              {loading
                ? isRegister
                  ? t("login.registering")
                  : t("login.loggingIn")
                : isRegister
                  ? t("login.createAccount")
                  : t("login.tabLogin")}

              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="login-footer">
            {t("login.footer")}
            <ShieldCheck size={15} />
          </p>
        </div>
      </main>
    </div>
  );
}

export default Login;
