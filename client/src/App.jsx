import {
  ShieldCheck,
  Heart,
  HeartHandshake,
  ArrowRight,
  Menu,
  X,
  MessageCircle,
  BookOpen,
  Users,
  Sparkles,
  ChevronRight,
  User,
  LogOut,
} from "lucide-react";

import { useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import "./App.css";
import "./dark.css";
import ThemeToggle from "./ThemeToggle";
import LanguageSwitcher from "./components/LanguageSwitcher";
import Report from "./pages/Report";
import Login from "./pages/Login";
import MyReports from "./pages/MyReports";
import ProtectedRoute from "./components/ProtectedRoute";
import AiAdvisor from "./pages/AiAdvisor";
import { useAuth } from "./context/AuthContext";
import { useLanguage } from "./context/LanguageContext";

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { t } = useLanguage();

  return (
    <div className="website">
      {/* NAVBAR */}
      <header className="navbar">
        <Link to="/" className="brand">
          <div className="brand-icon">
            <ShieldCheck size={25} />
          </div>
          <span>
            SafeSchool<span className="brand-ai">.AI</span>
          </span>
        </Link>

        <button
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={t("nav.toggle")}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <a href="#about" onClick={() => setMenuOpen(false)}>
            {t("nav.about")}
          </a>

          <a href="#problems" onClick={() => setMenuOpen(false)}>
            {t("nav.types")}
          </a>

          <a href="#mission" onClick={() => setMenuOpen(false)}>
            {t("nav.mission")}
          </a>

          <a href="#help" onClick={() => setMenuOpen(false)}>
            {t("nav.help")}
          </a>

          <Link
            to="/ai-advisor"
            className="nav-ai"
            onClick={() => setMenuOpen(false)}
          >
            <Sparkles size={14} />
            {t("nav.ai")}
          </Link>

          {user && (
            <Link to="/my-reports" onClick={() => setMenuOpen(false)}>
              {t("nav.myReports")}
            </Link>
          )}

          {user ? (
            <>
              <span className="nav-user">
                <User size={15} />
                {user.name}
              </span>

              <button
                type="button"
                className="nav-logout"
                onClick={() => {
                  logout();
                  setMenuOpen(false);
                }}
              >
                <LogOut size={15} />
                {t("nav.logout")}
              </button>
            </>
          ) : (
            <Link to="/login" onClick={() => setMenuOpen(false)}>
              {t("nav.login")}
            </Link>
          )}
        </nav>

        <Link to="/report" className="nav-cta">
          {t("nav.cta")} <ArrowRight size={16} />
        </Link>
      </header>

      <main>
        {/* HERO */}
        <section className="hero">
          <div className="hero-content">
            <div className="eyebrow">
              <Sparkles size={15} />
              {t("hero.eyebrow")}
            </div>

            <h1>
              {t("hero.titleA")}
              <span> {t("hero.titleB")}</span>
            </h1>

            <p className="hero-description">{t("hero.description")}</p>

            <div className="hero-actions">
              <Link to="/report" className="btn-primary">
                {t("hero.ctaHelp")} <ArrowRight size={18} />
              </Link>

              <a href="#about" className="btn-secondary">
                {t("hero.ctaMore")}
              </a>

              {user ? (
                <Link to="/my-reports" className="btn-secondary">
                  <User size={18} />
                  {t("hero.greeting", { name: user.name })}
                </Link>
              ) : (
                <Link to="/login" className="btn-secondary">
                  <User size={18} />
                  {t("hero.account")}
                </Link>
              )}
            </div>

            <div className="trust-line">
              <div className="trust-icon">
                <Heart size={17} />
              </div>
              <span>{t("hero.trust")}</span>
            </div>
          </div>

          <div className="hero-art">
            <div className="art-glow"></div>

            <div className="art-card">
              <div className="art-top">
                <span className="art-dot"></span>
                <span>{t("art.safeSpace")}</span>
                <ShieldCheck size={19} />
              </div>

              <div className="people-art">
                <div className="person person-one">
                  <div className="person-head"></div>
                  <div className="person-body"></div>
                </div>

                <div className="person person-two">
                  <div className="person-head"></div>
                  <div className="person-body"></div>
                </div>

                <div className="person person-three">
                  <div className="person-head"></div>
                  <div className="person-body"></div>
                </div>

                <div className="heart-center">
                  <Heart fill="currentColor" size={34} />
                </div>
              </div>

              <div className="art-message">
                <h3>{t("art.together")}</h3>
                <p>{t("art.kindness")}</p>
              </div>
            </div>

            <div className="floating-card floating-one">
              <div className="float-icon purple-bg">
                <HeartHandshake size={22} />
              </div>
              <div>
                <strong>{t("art.kindTitle")}</strong>
                <small>{t("art.kindSub")}</small>
              </div>
            </div>

            <div className="floating-card floating-two">
              <div className="float-icon pink-bg">
                <ShieldCheck size={22} />
              </div>
              <div>
                <strong>{t("art.safeTitle")}</strong>
                <small>{t("art.safeSub")}</small>
              </div>
            </div>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="stats">
          <div className="stat-item">
            <Users size={25} />
            <div>
              <strong>{t("stats.all")}</strong>
              <span>{t("stats.allSub")}</span>
            </div>
          </div>

          <div className="stat-item">
            <HeartHandshake size={25} />
            <div>
              <strong>{t("stats.support")}</strong>
              <span>{t("stats.supportSub")}</span>
            </div>
          </div>

          <div className="stat-item">
            <ShieldCheck size={25} />
            <div>
              <strong>{t("stats.safety")}</strong>
              <span>{t("stats.safetySub")}</span>
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section className="section about-section" id="about">
          <div className="section-heading">
            <span className="section-label">{t("about.label")}</span>

            <h2>
              {t("about.titleA")} <span>{t("about.titleB")}</span>
            </h2>

            <p>{t("about.desc")}</p>
          </div>

          <div className="feature-grid">
            <article className="feature-card">
              <div className="feature-icon icon-purple">
                <ShieldCheck size={27} />
              </div>

              <h3>{t("about.card1Title")}</h3>

              <p>{t("about.card1Text")}</p>

              <a href="#help">
                {t("about.more")} <ChevronRight size={16} />
              </a>
            </article>

            <article className="feature-card">
              <div className="feature-icon icon-pink">
                <MessageCircle size={27} />
              </div>

              <h3>{t("about.card2Title")}</h3>

              <p>{t("about.card2Text")}</p>

              <a href="#help">
                {t("about.more")} <ChevronRight size={16} />
              </a>
            </article>

            <article className="feature-card">
              <div className="feature-icon icon-blue">
                <BookOpen size={27} />
              </div>

              <h3>{t("about.card3Title")}</h3>

              <p>{t("about.card3Text")}</p>

              <a href="#problems">
                {t("about.more")} <ChevronRight size={16} />
              </a>
            </article>
          </div>
        </section>

        {/* TYPES */}
        <section className="types-section" id="problems">
          <div className="section section-inner">
            <div className="section-heading">
              <span className="section-label">{t("types.label")}</span>

              <h2>
                {t("types.titleA")} <span>{t("types.titleB")}</span>
              </h2>

              <p>{t("types.desc")}</p>
            </div>

            <div className="type-grid">
              <article className="type-card">
                <div className="type-emoji">💬</div>
                <h3>{t("types.verbalTitle")}</h3>
                <p>{t("types.verbalText")}</p>
              </article>

              <article className="type-card">
                <div className="type-emoji">🤝</div>
                <h3>{t("types.physicalTitle")}</h3>
                <p>{t("types.physicalText")}</p>
              </article>

              <article className="type-card">
                <div className="type-emoji">💜</div>
                <h3>{t("types.socialTitle")}</h3>
                <p>{t("types.socialText")}</p>
              </article>

              <article className="type-card">
                <div className="type-emoji">📱</div>
                <h3>{t("types.cyberTitle")}</h3>
                <p>{t("types.cyberText")}</p>
              </article>
            </div>
          </div>
        </section>

        {/* MISSION */}
        <section className="mission-section" id="mission">
          <div className="mission-content">
            <span className="section-label">{t("mission.label")}</span>

            <h2>{t("mission.title")}</h2>

            <p>{t("mission.text")}</p>

            <Link to="/report" className="btn-white">
              {t("mission.cta")} <ArrowRight size={18} />
            </Link>
          </div>

          <div className="mission-decoration">
            <HeartHandshake size={125} strokeWidth={1.2} />
            <Sparkles className="mission-sparkle" size={34} />
          </div>
        </section>

        {/* HELP */}
        <section className="help-section" id="help">
          <div className="help-card">
            <div className="help-text">
              <span className="section-label">{t("help.label")}</span>

              <h2>
                {t("help.titleA")} <span>{t("help.titleB")}</span>
              </h2>

              <p>{t("help.text")}</p>

              <div className="help-actions">
                <Link to="/report" className="btn-primary">
                  {t("help.cta")} <ArrowRight size={18} />
                </Link>

                <Link to="/ai-advisor" className="btn-secondary">
                  <Sparkles size={17} />
                  {t("help.ai")}
                </Link>
              </div>
            </div>

            <div className="help-visual">
              <div className="help-circle">
                <HeartHandshake size={85} />
              </div>
              <span className="help-heart">♥</span>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <Link to="/" className="brand footer-brand">
          <div className="brand-icon">
            <ShieldCheck size={24} />
          </div>

          <span>
            SafeSchool<span className="brand-ai">.AI</span>
          </span>
        </Link>

        <p>{t("footer.text")}</p>

        <a
          href="https://www.tbceducation.ge/"
          target="_blank"
          rel="noreferrer"
          className="tbc-logo-link"
          aria-label="TBC Education"
        >
          <img src="/tbc-logo.svg" alt="TBC Education" className="tbc-logo" />
        </a>

        <div className="footer-bottom">
          © 2026 SafeSchool AI. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/report" element={<Report />} />
        <Route path="/login" element={<Login />} />
        <Route path="/ai-advisor" element={<AiAdvisor />} />
        <Route
          path="/my-reports"
          element={
            <ProtectedRoute>
              <MyReports />
            </ProtectedRoute>
          }
        />
      </Routes>
      <LanguageSwitcher />
      <ThemeToggle />
    </BrowserRouter>
  );
}

export default App;
