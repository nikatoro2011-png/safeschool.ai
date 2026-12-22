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
import "./MyReports.css";

const CATEGORY_LABELS = {
  verbal: "ვერბალური",
  physical: "ფიზიკური",
  social: "სოციალური",
  cyber: "კიბერბულინგი",
  other: "სხვა",
};

const STATUS_LABELS = {
  Pending: "მოლოდინში",
  "In Review": "განხილვაში",
  Resolved: "მოგვარებული",
};

function formatDate(value) {
  if (!value) return "";

  return new Date(value).toLocaleDateString("ka-GE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function MyReports() {
  const { user, logout } = useAuth();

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
          (err.response
            ? "რეპორტების ჩატვირთვა ვერ მოხერხდა. სცადე თავიდან."
            : "სერვერთან დაკავშირება ვერ მოხერხდა. შეამოწმე ინტერნეტი და სცადე თავიდან.")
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
      setEditError("აღწერა უნდა შეიცავდეს მინიმუმ 10 სიმბოლოს.");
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
      setSuccess("რეპორტი წარმატებით განახლდა.");
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }

      setEditError(
        err.response?.data?.message || "შენახვა ვერ მოხერხდა. სცადე თავიდან."
      );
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
      setSuccess("რეპორტი წარმატებით წაიშალა.");
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }

      setActionError(
        err.response?.data?.message || "წაშლა ვერ მოხერხდა. სცადე თავიდან."
      );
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
          მთავარზე დაბრუნება
        </Link>
      </header>

      <main className="my-container">

        <div className="my-heading">
          <span className="section-label">YOUR REPORTS</span>

          <h1>
            გამარჯობა, <span>{user?.name}</span>!
          </h1>

          <p>
            აქ ჩანს შენი სახელით გაგზავნილი შეტყობინებები. ანონიმურად
            გაგზავნილი რეპორტები აქ არ ჩანს — ისინი შენს ანგარიშს არ უკავშირდება.
          </p>
        </div>

        <div className="my-toolbar">
          <span className="my-count">
            {!loading && !error
              ? `სულ: ${reports.length} შეტყობინება`
              : "შენი შეტყობინებები"}
          </span>

          <Link to="/report" className="my-new-btn">
            <Plus size={18} />
            ახალი შეტყობინება
          </Link>
        </div>

        {success && (
          <div className="my-banner success" role="status">
            <CheckCircle size={18} />
            <span>{success}</span>
            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="დახურვა"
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
              aria-label="დახურვა"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="my-state">
            <Loader2 className="my-spin" size={38} />
            <h3>იტვირთება...</h3>
            <p>ვიღებთ შენს რეპორტებს.</p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="my-state error">
            <AlertCircle size={42} />
            <h3>ვერ ჩამოიტვირთა</h3>
            <p>{error}</p>
            <button type="button" className="my-btn-primary" onClick={loadReports}>
              <RefreshCw size={16} />
              თავიდან ცდა
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && reports.length === 0 && (
          <div className="my-state empty">
            <div className="my-state-icon">
              <FileText size={36} />
            </div>
            <h3>ჯერ არაფერი გაქვს გაგზავნილი</h3>
            <p>
              თუ რამე გაწუხებს, შეგიძლია მოგვწერო — სახელით ან ანონიმურად.
              შენი ხმა მნიშვნელოვანია.
            </p>
            <Link to="/report" className="my-btn-primary">
              <Plus size={17} />
              შეტყობინების გაგზავნა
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
                      {CATEGORY_LABELS[report.category] || report.category}
                    </span>

                    <span
                      className={`my-status status-${String(report.status)
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {STATUS_LABELS[report.status] || report.status}
                    </span>
                  </div>

                  {isEditing ? (
                    <div className="my-edit">
                      <label>
                        ბულინგის ტიპი
                        <select
                          value={editForm.category}
                          onChange={(e) =>
                            setEditForm({ ...editForm, category: e.target.value })
                          }
                        >
                          {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label>
                        სად მოხდა შემთხვევა?
                        <input
                          value={editForm.location}
                          onChange={(e) =>
                            setEditForm({ ...editForm, location: e.target.value })
                          }
                          placeholder="მაგალითად: სკოლის დერეფანში"
                        />
                      </label>

                      <label>
                        აღწერა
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
                              ინახება...
                            </>
                          ) : (
                            <>
                              <Save size={16} />
                              შენახვა
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          className="my-btn-ghost"
                          onClick={cancelEdit}
                          disabled={saving}
                        >
                          გაუქმება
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
                          {formatDate(report.createdAt)}
                        </span>
                      </div>

                      {deletingId === report._id ? (
                        <div className="my-confirm">
                          <span>ნამდვილად გინდა ამ რეპორტის წაშლა?</span>

                          <div className="my-actions">
                            <button
                              type="button"
                              className="my-btn-danger"
                              onClick={() => deleteReport(report._id)}
                              disabled={deleteBusyId === report._id}
                            >
                              {deleteBusyId === report._id
                                ? "იშლება..."
                                : "დიახ, წაშალე"}
                            </button>

                            <button
                              type="button"
                              className="my-btn-ghost"
                              onClick={() => setDeletingId(null)}
                              disabled={deleteBusyId === report._id}
                            >
                              გაუქმება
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
                            რედაქტირება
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
                            წაშლა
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