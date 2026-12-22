import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck, Mail, Lock, User, ArrowRight, Heart } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./Login.css";

function Login() {
  const { register, login } = useAuth();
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
      setMessage("სახელი უნდა შედგებოდეს მინიმუმ 2 სიმბოლოსგან.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setMessage("გთხოვ, მიუთითე სწორი ელფოსტა.");
      return;
    }

    if (form.password.length < 8) {
      setMessage("პაროლი მინიმუმ 8 სიმბოლო უნდა იყოს.");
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
        setMessage(
          error.response.data?.message || "დაფიქსირდა შეცდომა. სცადე თავიდან.",
        );
      } else {
        setMessage(
          "სერვერთან დაკავშირება ვერ მოხერხდა. შეამოწმე ინტერნეტი და სცადე თავიდან.",
        );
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
          მთავარზე დაბრუნება
        </Link>
      </header>

      <main className="login-main">
        <div className="login-card">
          <div className="login-icon">
            <Heart size={30} />
          </div>

          <span className="section-label">WELCOME TO SAFESCHOOL</span>

          <h1>
            {isRegister ? "შემოგვიერთდი!" : "კეთილი იყოს შენი დაბრუნება!"}
          </h1>

          <p className="login-subtitle">
            {isRegister
              ? "შექმენი ანგარიში და გახდი უსაფრთხო სკოლის ნაწილი."
              : "შედი შენს ანგარიშზე და განაგრძე."}
          </p>

          <div className="login-tabs">
            <button
              type="button"
              className={isRegister ? "active" : ""}
              onClick={() => switchTab(true)}
            >
              რეგისტრაცია
            </button>

            <button
              type="button"
              className={!isRegister ? "active" : ""}
              onClick={() => switchTab(false)}
            >
              შესვლა
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <div className="login-field">
                <label>სახელი</label>

                <div className="login-input">
                  <User size={18} />

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="შეიყვანე სახელი"
                    required
                  />
                </div>
              </div>
            )}

            <div className="login-field">
              <label>ელფოსტა</label>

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
              <label>პაროლი</label>

              <div className="login-input">
                <Lock size={18} />

                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="შეიყვანე პაროლი"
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
                  ? "მიმდინარეობს რეგისტრაცია..."
                  : "მიმდინარეობს შესვლა..."
                : isRegister
                  ? "ანგარიშის შექმნა"
                  : "შესვლა"}

              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="login-footer">
            შენი უსაფრთხოება ჩვენი პრიორიტეტია.
            <ShieldCheck size={15} />
          </p>
        </div>
      </main>
    </div>
  );
}

export default Login;
