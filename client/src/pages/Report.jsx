
import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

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
      setError("გთხოვ, აირჩიო ბულინგის ტიპი.");
      return;
    }

    if (form.description.trim().length < 10) {
      setError("აღწერა უნდა შეიცავდეს მინიმუმ 10 სიმბოლოს.");
      return;
    }

    if (!anonymous && !form.name.trim()) {
      setError("გთხოვ, მიუთითო შენი სახელი.");
      return;
    }

    if (
      !anonymous &&
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
      setError("გთხოვ, მიუთითო სწორი ელფოსტა.");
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
        err.response?.data?.message ||
        "შეტყობინების გაგზავნა ვერ მოხერხდა. სცადე თავიდან."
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
          მთავარზე დაბრუნება
        </Link>
      </header>

      <main className="report-container">

        <div className="report-heading">
          <span className="section-label">
            YOUR VOICE MATTERS
          </span>

          <h1>
            მოგვისმინე. <span>ჩვენ შენთან ვართ.</span>
          </h1>

          <p>
            გაგვიზიარე მომხდარი. შენი შეტყობინება დაგვეხმარება
            უსაფრთხო სასკოლო გარემოს შექმნაში.
          </p>
        </div>

        {success ? (

          <div className="success-card">
            <CheckCircle size={65} color="#42ae82" />

            <h2>შეტყობინება მიღებულია!</h2>

            <p>
              მადლობა ნდობისთვის. გახსოვდეს, რომ დახმარების
              თხოვნა გამბედაობაა.
            </p>

            <Link to="/" className="btn-primary">
              მთავარ გვერდზე დაბრუნება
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
                  შენი უსაფრთხოება მნიშვნელოვანია
                </strong>

                <p>
                  შენ თავად ირჩევ, მიუთითო თუ არა შენი ვინაობა.
                </p>
              </div>
            </div>

            <h3>
              როგორ გსურს შეტყობინების გაგზავნა?
            </h3>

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

                <strong>ანონიმურად</strong>

                <small>
                  ჩემი ვინაობა არ გამოჩნდება
                </small>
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

                <strong>ჩემი სახელით</strong>

                <small>
                  მინდა დამიკავშირდნენ
                </small>
              </button>

            </div>

            {!anonymous && (

              <div className="form-group">

                <label>სახელი *</label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="შეიყვანე შენი სახელი"
                  required
                />

                <label>
                  ელფოსტა (არასავალდებულო)
                </label>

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

              <label>
                რა ტიპის ბულინგს ეხება შემთხვევა? *
              </label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >
                <option value="">
                  აირჩიე კატეგორია
                </option>

                <option value="verbal">
                  ვერბალური ბულინგი
                </option>

                <option value="physical">
                  ფიზიკური ბულინგი
                </option>

                <option value="social">
                  სოციალური ბულინგი
                </option>

                <option value="cyber">
                  კიბერბულინგი
                </option>

                <option value="other">
                  სხვა
                </option>

              </select>

              <label>სად მოხდა შემთხვევა?</label>

              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="მაგალითად: სკოლის დერეფანში"
              />

              <label>
                მოგვიყევი, რა მოხდა *
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="შეგიძლია აღწერო მომხდარი..."
                rows="6"
                minLength={10}
                required
              />

              <small className="form-hint">
                არ მიუთითო პაროლები ან სხვა პირადი საიდუმლო ინფორმაცია.
              </small>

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
              {loading
                ? "იგზავნება..."
                : "შეტყობინების გაგზავნა"
              }

              {!loading && <Send size={18} />}
            </button>

            <p className="form-footer">
              შენი შეტყობინება ინახება მონაცემთა ბაზაში.
            </p>

          </form>

        )}

      </main>
    </div>
  );
}

export default Report;
