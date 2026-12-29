import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

import {
  ShieldCheck,
  Send,
  Heart,
  ArrowLeft,
  CheckCircle,
  Lock
} from "lucide-react";

import { Link } from "react-router-dom";
import "../App.css";
import "./Report.css";

function Report() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [anonymous, setAnonymous] = useState(true);

  const [form, setForm] = useState({
    name: "",
    email: "",
    category: "",
    description: "",
    location: ""
  });

  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ავტორიზებული მომხმარებლის სახელი და ელფოსტა ავტომატურად ჩაიწერება
  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || user.name || "",
        email: prev.email || user.email || "",
      }));
    }
  }, [user]);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");

    if (!form.category) {
      setError(t("errors.category"));
      return;
    }

    if (form.description.trim().length < 10) {
      setError(t("errors.descriptionMin"));
      return;
    }

    if (!anonymous && !form.name.trim()) {
      setError(t("errors.nameRequired"));
      return;
    }

    if (
      !anonymous &&
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
      setError(t("errors.emailInvalid"));
      return;
    }

    setLoading(true);

    try {
      const response = await api.post(
        "/reports",
        {
          name: anonymous ? "" : form.name.trim(),
          email: anonymous ? "" : form.email.trim(),
          category: form.category,
          description: form.description.trim(),
          location: form.location.trim(),
          anonymous
        }
      );

      console.log("Report created:", response.data);

      setSuccess(true);

    } catch (err) {
      console.error("Report error:", err.response?.data || err);

      setError(
        err.response?.data?.message || t("errors.sendFailed")
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="report-page">

      <header className="report-header">
        <Link to="/" className="brand">
          <div className="brand-icon">
            <ShieldCheck size={24} />
          </div>
          SafeSchool<span className="brand-ai">.AI</span>
        </Link>

        <Link to="/" className="back-link">
          <ArrowLeft size={17} />
          {t("common.backHome")}
        </Link>
      </header>

      <main className="report-container">

        <div className="report-heading">
          <span className="section-label">
            {t("report.label")}
          </span>

          <h1>
            {t("report.titleA")} <span>{t("report.titleB")}</span>
          </h1>

          <p>{t("report.desc")}</p>
        </div>

        {success ? (

          <div className="success-card">
            <CheckCircle size={65} color="#42ae82" />

            <h2>{t("report.successTitle")}</h2>

            <p>{t("report.successText")}</p>

            <Link to="/" className="btn-primary">
              {t("report.successBtn")}
            </Link>
          </div>

        ) : (

          <form
            className="report-form"
            onSubmit={handleSubmit}
          >

            <div className="privacy-box">
              <Lock size={21} />

              <div>
                <strong>
                  {t("report.privacyTitle")}
                </strong>

                <p>{t("report.privacyText")}</p>
              </div>
            </div>

            <h3>{t("report.identityQ")}</h3>

            <div className="identity-options">

              <button
                type="button"
                className={
                  anonymous
                    ? "identity-option selected"
                    : "identity-option"
                }
                onClick={() => setAnonymous(true)}
              >
                <ShieldCheck size={24} />

                <strong>{t("report.anon")}</strong>

                <small>{t("report.anonSub")}</small>
              </button>

              <button
                type="button"
                className={
                  !anonymous
                    ? "identity-option selected"
                    : "identity-option"
                }
                onClick={() => setAnonymous(false)}
              >
                <Heart size={24} />

                <strong>{t("report.named")}</strong>

                <small>{t("report.namedSub")}</small>
              </button>

            </div>

            {!anonymous && (

              <div className="form-group">

                <label>{t("report.nameLabel")}</label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder={t("report.namePlaceholder")}
                  required
                />

                <label>{t("report.emailLabel")}</label>

                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="example@email.com"
                />

              </div>
            )}

            <div className="form-group">

              <label>{t("report.categoryLabel")}</label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >
                <option value="">{t("report.categoryPlaceholder")}</option>

                <option value="verbal">{t("report.catVerbal")}</option>

                <option value="physical">{t("report.catPhysical")}</option>

                <option value="social">{t("report.catSocial")}</option>

                <option value="cyber">{t("report.catCyber")}</option>

                <option value="other">{t("report.catOther")}</option>

              </select>

              <label>{t("report.locationLabel")}</label>

              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder={t("report.locationPlaceholder")}
              />

              <label>{t("report.descLabel")}</label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder={t("report.descPlaceholder")}
                rows="6"
                minLength={10}
                required
              />

              <small className="form-hint">{t("report.hint")}</small>

            </div>

            {error && (
              <p className="form-error">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="submit-report"
              disabled={loading}
            >
              {loading ? t("report.sending") : t("report.submit")}

              {!loading && <Send size={18} />}
            </button>

            <p className="form-footer">{t("report.footer")}</p>

          </form>

        )}

      </main>
    </div>
  );
}

export default Report;
