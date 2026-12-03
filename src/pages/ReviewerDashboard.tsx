import { useEffect, useState } from "react";
import { LogOut, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { fetchReviewerDashboard, logoutUnified } from "../api/authApi";
import { useVoiceRecorder } from "../context/VoiceRecorderContext";

export default function ReviewerDashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { cancelRecording } = useVoiceRecorder();

  const [reviewerId, setReviewerId] = useState("");
  const [reviewerName, setReviewerName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchReviewerDashboard()
      .then((data) => {
        if (!cancelled) {
          setReviewerId(data.reviewer.reviewer_id);
          setReviewerName(data.reviewer.name);
        }
      })
      .catch(() => {
        if (!cancelled) {
          void logoutUnified().finally(() =>
            navigate("/login", { replace: true }),
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleLogout = async () => {
    cancelRecording();
    await logoutUnified();
    navigate("/login", { replace: true });
  };

  return (
    <main className="min-h-screen bg-[#FAFBF7] px-4 py-10 text-[#173B28]">
      <div className="mx-auto max-w-2xl rounded-3xl border border-[#DCE8D9] bg-white p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5ECE2] pb-6">
          <div className="flex items-center gap-3">
            <img
              src="/safelink-logo.png"
              alt={t("common.logoAlt")}
              className="h-10 w-10 object-contain"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2F8F4E]">
                SafeLink
              </p>
              <h1 className="text-2xl font-bold text-[#173B28]">
                {t("auth.reviewer.heading")}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DCE8D9] bg-white px-4 py-2.5 text-sm font-semibold text-[#173B28] transition hover:border-[#AFCDAF] hover:bg-[#F4F7F2]"
          >
            <LogOut size={16} />
            {t("common.logOut")}
          </button>
        </div>

        <div className="mt-8 rounded-2xl border border-[#DCE8D9] bg-[#E7F1E3]/60 p-6">
          <div className="flex items-start gap-3">
            <ShieldCheck size={22} className="mt-0.5 shrink-0 text-[#2F8F4E]" />
            <div>
              <h2 className="text-lg font-semibold text-[#173B28]">
                {loading
                  ? t("common.loading")
                  : t("auth.reviewer.welcome", {
                      name: reviewerName || reviewerId || t("auth.reviewer.roleName"),
                    })}
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#5B6F62]">
                {t("auth.reviewer.comingSoon")}
              </p>
              {reviewerId && (
                <p className="mt-3 font-mono text-xs font-semibold text-[#176B3A]">
                  {reviewerId}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
