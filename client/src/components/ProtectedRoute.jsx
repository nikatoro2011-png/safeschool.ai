import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

function ProtectedRoute({ children }) {
  const { user, checking } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  // სანამ ტოკენს სერვერი ამოწმებს, ვაჩვენებთ ჩატვირთვას
  if (checking) {
    return (
      <div className="protected-loading">
        <div className="protected-spinner"></div>
        <p>{t("protected.checking")}</p>
      </div>
    );
  }

  // ავტორიზებული არ არის — გადავამისამართოთ შესვლის გვერდზე
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

export default ProtectedRoute;
