import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  ArrowLeft,
  Plus,
  FileText,
  MapPin,
  Calendar,
  Pencil,
  Trash2,
  CheckCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  X,
  Save,
} from "lucide-react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import "./MyReports.css";

const CATEGORY_KEYS = {
  verbal: "my.catVerbal",
  physical: "my.catPhysical",
  social: "my.catSocial",
  cyber: "my.catCyber",
  other: "my.catOther",
};

const STATUS_KEYS = {
  Pending: "my.statusPending",
  "In Review": "my.statusInReview",
  Resolved: "my.statusResolved",
};

const DATE_LOCALES = {
  ka: "ka-GE",
  en: "en-US",
  ru: "ru-RU",
  es: "es-ES",
};

function formatDate(value, lang) {
  if (!value) return "";

  return new Date(value).toLocaleDateString(DATE_LOCALES[lang] || "ka-GE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function MyReports() {
  const { user, logout } = useAuth();
  const { t, lang } = useLanguage();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");
  const [actionError, setActionError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    category: "other",
    location: "",
    description: "",
  });
  const [editError, setEditError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deletingId, setDeletingId] = useState(null);
  const [deleteBusyId, setDeleteBusyId] = useState(null);

  async function loadReports() {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/reports/my");
      setReports(data.reports || []);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }

      setError(
        err.response?.data?.message ||
          (err.response ? t("errors.loadFailed") : t("errors.network"))
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
    // გვერდი იხსნება ერთხელ — რეპორტები იტვირთება მხოლოდ პირველ ჩატვირთვაზე
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // წარმატების შეტყობინება 5 წამში თავად ქრება
  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => setSuccess(""), 5000);
    return () => clearTimeout(timer);
  }, [success]);

  function startEdit(report) {
    setEditingId(report._id);
    setEditForm({
      category: report.category,
      location: report.location || "",
      description: report.description || "",
    });
    setEditError("");
    setSuccess("");
    setActionError("");
    setDeletingId(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditError("");
  }

  async function saveEdit(reportId) {
    setEditError("");

    if (editForm.description.trim().length < 10) {
      setEditError(t("errors.descriptionMin"));
      return;
    }

    setSaving(true);

    try {
      const { data } = await api.put(`/reports/${reportId}`, {
        category: editForm.category,
        location: editForm.location.trim(),
        description: editForm.description.trim(),
      });

      setReports((prev) =>
        prev.map((item) => (item._id === reportId ? data.report : item))
      );
      setEditingId(null);
      setSuccess("my.successUpdate");
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }

      setEditError(err.response?.data?.message || t("errors.saveFailed"));
    } finally {
      setSaving(false);
    }
  }

  async function deleteReport(reportId) {
    setDeleteBusyId(reportId);
    setActionError("");
    setSuccess("");

    try {
      await api.delete(`/reports/${reportId}`);

      setReports((prev) => prev.filter((item) => item._id !== reportId));
      setDeletingId(null);
      setSuccess("my.successDelete");
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }

      setActionError(err.response?.data?.message || t("errors.deleteFailed"));
    } finally {
      setDeleteBusyId(null);
    }
  }

  return (
    <div className="myreports-page">

      <header className="my-header">
        <Link to="/" className="brand">
          <div className="brand-icon">
            <ShieldCheck size={24} />
          </div>
          SafeSchool<span className="brand-ai">.AI</span>
        </Link>

        <Link to="/" className="my-back">
          <ArrowLeft size={17} />
          {t("common.backHome")}
        </Link>
      </header>

      <main className="my-container">

        <div className="my-heading">
          <span className="section-label">{t("my.label")}</span>

          <h1>
            {t("my.helloPrefix")}
            <span>{user?.name}</span>
            {t("my.helloSuffix")}
          </h1>

          <p>{t("my.desc")}</p>
        </div>

        <div className="my-toolbar">
          <span className="my-count">
            {!loading && !error
              ? t("my.countTotal", { count: reports.length })
              : t("my.countDefault")}
          </span>

          <Link to="/report" className="my-new-btn">
            <Plus size={18} />
            {t("my.newBtn")}
          </Link>
        </div>

        {success && (
          <div className="my-banner success" role="status">
            <CheckCircle size={18} />
            <span>{t(success)}</span>
            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label={t("my.close")}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {actionError && (
          <div className="my-banner error" role="alert">
            <AlertCircle size={18} />
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError("")}
              aria-label={t("my.close")}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="my-state">
            <Loader2 className="my-spin" size={38} />
            <h3>{t("my.loadingTitle")}</h3>
            <p>{t("my.loadingText")}</p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="my-state error">
            <AlertCircle size={42} />
            <h3>{t("my.errorTitle")}</h3>
            <p>{error}</p>
            <button type="button" className="my-btn-primary" onClick={loadReports}>
              <RefreshCw size={16} />
              {t("my.retry")}
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && reports.length === 0 && (
          <div className="my-state empty">
            <div className="my-state-icon">
              <FileText size={36} />
            </div>
            <h3>{t("my.emptyTitle")}</h3>
            <p>{t("my.emptyText")}</p>
            <Link to="/report" className="my-btn-primary">
              <Plus size={17} />
              {t("my.emptyBtn")}
            </Link>
          </div>
        )}

        {/* LIST */}
        {!loading && !error && reports.length > 0 && (
          <div className="my-list">
            {reports.map((report) => {
              const isEditing = editingId === report._id;

              return (
                <article className="my-card" key={report._id}>

                  <div className="my-card-top">
                    <span className="my-badge">
                      {CATEGORY_KEYS[report.category]
                        ? t(CATEGORY_KEYS[report.category])
                        : report.category}
                    </span>

                    <span
                      className={`my-status status-${String(report.status)
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {STATUS_KEYS[report.status]
                        ? t(STATUS_KEYS[report.status])
                        : report.status}
                    </span>
                  </div>

                  {isEditing ? (
                    <div className="my-edit">
                      <label>
                        {t("my.editCategory")}
                        <select
                          value={editForm.category}
                          onChange={(e) =>
                            setEditForm({ ...editForm, category: e.target.value })
                          }
                        >
                          {Object.entries(CATEGORY_KEYS).map(([value, key]) => (
                            <option key={value} value={value}>
                              {t(key)}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label>
                        {t("my.editLocation")}
                        <input
                          value={editForm.location}
                          onChange={(e) =>
                            setEditForm({ ...editForm, location: e.target.value })
                          }
                          placeholder={t("my.editLocationPlaceholder")}
                        />
                      </label>

                      <label>
                        {t("my.editDescription")}
                        <textarea
                          rows="5"
                          value={editForm.description}
                          onChange={(e) =>
                            setEditForm({ ...editForm, description: e.target.value })
                          }
                        />
                      </label>

                      {editError && (
                        <p className="my-error-text" role="alert">
                          {editError}
                        </p>
                      )}

                      <div className="my-actions">
                        <button
                          type="button"
                          className="my-btn-primary"
                          onClick={() => saveEdit(report._id)}
                          disabled={saving}
                        >
                          {saving ? (
                            <>
                              <Loader2 className="my-spin" size={16} />
                              {t("my.saving")}
                            </>
                          ) : (
                            <>
                              <Save size={16} />
                              {t("my.save")}
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          className="my-btn-ghost"
                          onClick={cancelEdit}
                          disabled={saving}
                        >
                          {t("my.cancel")}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="my-description">{report.description}</p>

                      <div className="my-meta">
                        {report.location && (
                          <span>
                            <MapPin size={14} />
                            {report.location}
                          </span>
                        )}

                        <span>
                          <Calendar size={14} />
                          {formatDate(report.createdAt, lang)}
                        </span>
                      </div>

                      {deletingId === report._id ? (
                        <div className="my-confirm">
                          <span>{t("my.confirmDelete")}</span>

                          <div className="my-actions">
                            <button
                              type="button"
                              className="my-btn-danger"
                              onClick={() => deleteReport(report._id)}
                              disabled={deleteBusyId === report._id}
                            >
                              {deleteBusyId === report._id
                                ? t("my.deleting")
                                : t("my.yesDelete")}
                            </button>

                            <button
                              type="button"
                              className="my-btn-ghost"
                              onClick={() => setDeletingId(null)}
                              disabled={deleteBusyId === report._id}
                            >
                              {t("my.cancel")}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="my-actions">
                          <button
                            type="button"
                            className="my-btn-ghost"
                            onClick={() => startEdit(report)}
                          >
                            <Pencil size={15} />
                            {t("my.edit")}
                          </button>

                          <button
                            type="button"
                            className="my-btn-ghost danger"
                            onClick={() => {
                              setDeletingId(report._id);
                              setActionError("");
                            }}
                          >
                            <Trash2 size={15} />
                            {t("my.delete")}
                          </button>
                        </div>
                      )}
                    </>
                  )}

                </article>
              );
            })}
          </div>
        )}

      </main>
    </div>
  );
}

export default MyReports;
