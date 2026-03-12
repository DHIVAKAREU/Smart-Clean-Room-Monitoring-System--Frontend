import { useState, useRef, useCallback } from "react";
import { CheckCircle, AlertTriangle, XCircle } from "lucide-react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./components/auth/Login";
import Home from "./pages/Home";

/**
 * Main Content Component to handle conditional rendering based on Auth
 */
const AppContent = () => {
  const { isAuthenticated } = useAuth();
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  const addToast = useCallback((msg, type) => {
    const id = ++toastId.current;
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 5000);
  }, []);

  return (
    <>
      {isAuthenticated ? (
        <Home addToast={addToast} />
      ) : (
        <Login addToast={addToast} />
      )}

      {/* GLOBAL TOAST NOTIFICATIONS */}
      <div className="fixed bottom-6 right-6 z-[100] space-y-3 pointer-events-none flex flex-col items-end">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`flex items-start gap-4 px-5 py-4 rounded-2xl border backdrop-blur-2xl text-sm font-bold shadow-[0_20px_50px_rgba(0,0,0,0.4)] pointer-events-auto transform transition-all animate-slide-in ${
              t.type === "critical" ? "bg-rose-950/90 border-[#FF003C]/30 text-rose-100 shadow-[#FF003C]/20" :
              t.type === "warning" ? "bg-amber-950/90 border-amber-500/30 text-amber-100 shadow-amber-900/20" :
              "bg-zinc-900/90 border-emerald-500/30 text-slate-100 shadow-black/50"
            }`}
          >
            {t.type === "critical" ? <XCircle size={22} className="text-[#FF003C] shrink-0" /> :
             t.type === "warning" ? <AlertTriangle size={22} className="text-amber-400 shrink-0" /> :
             <CheckCircle size={22} className="text-emerald-400 shrink-0" />}
            <span className="leading-snug font-['Inter'] pt-1">{t.msg}</span>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(20px) scale(0.95); }
          to { opacity: 1; transform: translateX(0) scale(1); }
        }
        .animate-slide-in {
          animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(15, 23, 42, 0.5);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(51, 65, 85, 0.8);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(71, 85, 105, 1);
        }
      `}</style>
    </>
  );
};

/**
 * Root App Component
 */
export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
