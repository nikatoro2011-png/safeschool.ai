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
import Report from "./pages/Report";
import Login from "./pages/Login";
import MyReports from "./pages/MyReports";
import ProtectedRoute from "./components/ProtectedRoute";
import AiAdvisor from "./pages/AiAdvisor";
import { useAuth } from "./context/AuthContext";

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();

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
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <a href="#about" onClick={() => setMenuOpen(false)}>
            ჩვენ შესახებ
          </a>

          <a href="#problems" onClick={() => setMenuOpen(false)}>
            ბულინგის ტიპები
          </a>

          <a href="#mission" onClick={() => setMenuOpen(false)}>
            ჩვენი მისია
          </a>

          <a href="#help" onClick={() => setMenuOpen(false)}>
            დახმარება
          </a>

          <Link
            to="/ai-advisor"
            className="nav-ai"
            onClick={() => setMenuOpen(false)}
          >
            <Sparkles size={14} />
            AI მრჩეველი
          </Link>

          {user && (
            <Link to="/my-reports" onClick={() => setMenuOpen(false)}>
              ჩემი რეპორტები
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
                გასვლა
              </button>
            </>
          ) : (
            <Link to="/login" onClick={() => setMenuOpen(false)}>
              შესვლა / რეგისტრაცია
            </Link>
          )}
        </nav>

        <Link to="/report" className="nav-cta">
          მიიღე დახმარება <ArrowRight size={16} />
        </Link>
      </header>

      <main>
        {/* HERO */}
        <section className="hero">
          <div className="hero-content">
            <div className="eyebrow">
              <Sparkles size={15} />
              EVERY STUDENT MATTERS
            </div>

            <h1>
              შექმენი სკოლა, სადაც ყველა
              <span> თავს უსაფრთხოდ გრძნობს.</span>
            </h1>

            <p className="hero-description">
              ბულინგის პრევენცია იწყება ერთმანეთის მოსმენით. ჩვენ გთავაზობთ
              უსაფრთხო სივრცეს, ცოდნასა და მხარდაჭერას უკეთესი სასკოლო
              გარემოსთვის.
            </p>

            <div className="hero-actions">
              <Link to="/report" className="btn-primary">
                დახმარების მიღება <ArrowRight size={18} />
              </Link>

              <a href="#about" className="btn-secondary">
                გაიგე მეტი
              </a>

              {user ? (
                <Link to="/my-reports" className="btn-secondary">
                  <User size={18} />
                  გამარჯობა, {user.name}
                </Link>
              ) : (
                <Link to="/login" className="btn-secondary">
                  <User size={18} />
                  ჩემი ანგარიში
                </Link>
              )}
            </div>

            <div className="trust-line">
              <div className="trust-icon">
                <Heart size={17} />
              </div>
              <span>შენი ხმა მნიშვნელოვანია. შენ მარტო არ ხარ.</span>
            </div>
          </div>

          <div className="hero-art">
            <div className="art-glow"></div>

            <div className="art-card">
              <div className="art-top">
                <span className="art-dot"></span>
                <span>SAFE SPACE</span>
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
                <h3>Together, we're stronger.</h3>
                <p>Kindness makes a difference.</p>
              </div>
            </div>

            <div className="floating-card floating-one">
              <div className="float-icon purple-bg">
                <HeartHandshake size={22} />
              </div>
              <div>
                <strong>იყავი კეთილი</strong>
                <small>ყოველდღე</small>
              </div>
            </div>

            <div className="floating-card floating-two">
              <div className="float-icon pink-bg">
                <ShieldCheck size={22} />
              </div>
              <div>
                <strong>შენ დაცული ხარ</strong>
                <small>შენი ხმა ისმის</small>
              </div>
            </div>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="stats">
          <div className="stat-item">
            <Users size={25} />
            <div>
              <strong>ყველა</strong>
              <span>მოსწავლე მნიშვნელოვანია</span>
            </div>
          </div>

          <div className="stat-item">
            <HeartHandshake size={25} />
            <div>
              <strong>მხარდაჭერა</strong>
              <span>შენ მარტო არ ხარ</span>
            </div>
          </div>

          <div className="stat-item">
            <ShieldCheck size={25} />
            <div>
              <strong>უსაფრთხოება</strong>
              <span>ჩვენი მთავარი მიზანი</span>
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section className="section about-section" id="about">
          <div className="section-heading">
            <span className="section-label">ABOUT US</span>

            <h2>
              რა არის <span>SafeSchool AI?</span>
            </h2>

            <p>
              პლატფორმა, რომელიც აერთიანებს ცოდნას, მხარდაჭერასა და ტექნოლოგიას
              ბულინგის პრევენციისთვის.
            </p>
          </div>

          <div className="feature-grid">
            <article className="feature-card">
              <div className="feature-icon icon-purple">
                <ShieldCheck size={27} />
              </div>

              <h3>უსაფრთხო სივრცე</h3>

              <p>
                ყველა მოსწავლეს აქვს უფლება ისწავლოს მშვიდ და მეგობრულ გარემოში.
              </p>

              <a href="#help">
                გაიგე მეტი <ChevronRight size={16} />
              </a>
            </article>

            <article className="feature-card">
              <div className="feature-icon icon-pink">
                <MessageCircle size={27} />
              </div>

              <h3>მხარდაჭერა</h3>

              <p>
                მიიღე ინფორმაცია, გაუზიარე შენი პრობლემა სანდო ადამიანს და
                მოითხოვე დახმარება.
              </p>

              <a href="#help">
                გაიგე მეტი <ChevronRight size={16} />
              </a>
            </article>

            <article className="feature-card">
              <div className="feature-icon icon-blue">
                <BookOpen size={27} />
              </div>

              <h3>განათლება</h3>

              <p>
                ისწავლე ბულინგის ამოცნობა და გაიგე, როგორ შეგიძლია მისი
                პრევენცია.
              </p>

              <a href="#problems">
                გაიგე მეტი <ChevronRight size={16} />
              </a>
            </article>
          </div>
        </section>

        {/* TYPES */}
        <section className="types-section" id="problems">
          <div className="section section-inner">
            <div className="section-heading">
              <span className="section-label">KNOWLEDGE IS POWER</span>

              <h2>
                ამოიცანი <span>ბულინგი</span>
              </h2>

              <p>
                ბულინგი სხვადასხვა ფორმით ვლინდება. მისი ამოცნობა პრევენციის
                პირველი ნაბიჯია.
              </p>
            </div>

            <div className="type-grid">
              <article className="type-card">
                <div className="type-emoji">💬</div>
                <h3>ვერბალური</h3>
                <p>დაცინვა, შეურაცხყოფა და დამამცირებელი სიტყვები.</p>
              </article>

              <article className="type-card">
                <div className="type-emoji">🤝</div>
                <h3>ფიზიკური</h3>
                <p>ფიზიკური ძალადობა ან სხვისი ნივთების დაზიანება.</p>
              </article>

              <article className="type-card">
                <div className="type-emoji">💜</div>
                <h3>სოციალური</h3>
                <p>განზრახ გარიყვა, იზოლაცია და ჭორების გავრცელება.</p>
              </article>

              <article className="type-card">
                <div className="type-emoji">📱</div>
                <h3>კიბერბულინგი</h3>
                <p>ონლაინ შევიწროება, მუქარა და დამამცირებელი შეტყობინებები.</p>
              </article>
            </div>
          </div>
        </section>

        {/* MISSION */}
        <section className="mission-section" id="mission">
          <div className="mission-content">
            <span className="section-label">OUR MISSION</span>

            <h2>სიკეთე პატარა ნაბიჯებით იწყება.</h2>

            <p>
              ერთი კეთილი სიტყვა, ერთი მხარდაჭერა და ერთი გაბედული ნაბიჯი
              შეიძლება დიდი ცვლილების დასაწყისი გახდეს.
            </p>

            <Link to="/report" className="btn-white">
              გახდი ცვლილების ნაწილი <ArrowRight size={18} />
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
              <span className="section-label">WE ARE HERE FOR YOU</span>

              <h2>
                შენ მარტო არ ხარ. <span>დახმარება არსებობს.</span>
              </h2>

              <p>
                თუ შენ ან შენს მეგობარს ბულინგის გამოცდილება გაქვთ, ესაუბრეთ
                სანდო მასწავლებელს, სკოლის ფსიქოლოგს ან ოჯახის წევრს. დახმარების
                თხოვნა გამბედაობაა.
              </p>

              <div className="help-actions">
                <Link to="/report" className="btn-primary">
                  მოითხოვე დახმარება <ArrowRight size={18} />
                </Link>

                <Link to="/ai-advisor" className="btn-secondary">
                  <Sparkles size={17} />
                  ჰკითხე AI მრჩეველს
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

        <p>ერთად შევქმნათ სკოლა, სადაც ყველა თავს უსაფრთხოდ გრძნობს.</p>

        <a
          href="https://www.tbcacademy.ge/"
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
    </BrowserRouter>
  );
}

export default App;