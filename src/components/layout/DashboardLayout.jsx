import { useAuth } from "../../context/AuthContext";
import { 
  Activity, Clock, Bell, Shield, User, Sliders, LogOut, X, AlertCircle, AlertTriangle 
} from "lucide-react";

/**
 * DashboardLayout - Main shell for the authenticated application
 * Contains Header, Navigation, and Global Alerts
 */
const DashboardLayout = ({ 
  children, 
  time, 
  globalSafe, 
  unreadCount, 
  showAlerts, 
  setShowAlerts, 
  alerts, 
  role, 
  acknowledgeAlert, 
  rectifyAlert, 
  openSettings, 
  addToast 
}) => {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#09090b] text-slate-100 font-['Inter'] relative overflow-x-hidden animate-fade-in">
      {/* Aurora Background Effects */}
      <div className="fixed top-0 left-0 w-[800px] h-[800px] bg-purple-900/10 blur-[150px] rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0" />
      <div className="fixed bottom-0 right-0 w-[800px] h-[800px] bg-teal-900/10 blur-[150px] rounded-full translate-x-1/2 translate-y-1/2 pointer-events-none z-0" />

      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-[#09090b]/40 backdrop-blur-xl border-b border-white/5 py-4 px-6 md:px-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500 to-purple-600 flex items-center justify-center shadow-lg shadow-rose-500/30">
              <Activity size={16} className="text-white" />
            </div>
            <div>
              <h1 className="text-sm font-['Space_Grotesk'] font-bold tracking-widest uppercase text-slate-100">Clean Room Monitor</h1>
              <p className="text-[10px] text-slate-500 tracking-wider uppercase font-semibold">ISO Class 5 · Zone A-Alpha</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Live clock */}
            <div className="hidden lg:flex items-center gap-2 text-[10px] font-bold tracking-widest text-slate-500 bg-white/5 border border-white/5 rounded-xl px-4 py-2 uppercase">
              <Clock size={12} className="text-rose-400" />
              <span className="tabular-nums">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
            </div>

            {/* Global status */}
            <div className={`flex items-center gap-2 text-[10px] font-black tracking-[0.2em] px-4 py-2 rounded-xl border transition-all duration-700 uppercase ${globalSafe ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-rose-500/10 border-rose-500/20 text-rose-400 shadow-[0_0_20px_rgba(255,0,60,0.1)]"}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${globalSafe ? "bg-emerald-400" : "bg-rose-400 animate-pulse"}`} />
              {globalSafe ? "STATUS: SAFE" : "STATUS: BREACH"}
            </div>

            {/* Bell & Alerts Container */}
            <div className="relative">
              <button 
                onClick={() => setShowAlerts(s => !s)} 
                className={`relative p-2.5 rounded-xl transition-all border ${showAlerts ? "bg-rose-500/10 border-rose-500/20 text-rose-400" : "bg-white/5 border-white/5 text-slate-400 hover:border-white/10 hover:text-slate-200"}`}
              >
                <Bell size={18} className={unreadCount > 0 ? "animate-bounce" : ""} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#FF003C] rounded-full text-white text-[9px] flex items-center justify-center font-black shadow-lg shadow-rose-900/40">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* ALERT LOG OVERLAY - Obsidian Glass */}
              {showAlerts && (
                <div className="absolute right-0 top-full mt-4 z-50 w-[420px] bg-zinc-950/95 border border-white/5 rounded-2xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-2xl animate-in slide-in-from-top-4 fade-in duration-300">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xs font-['Space_Grotesk'] font-bold text-white tracking-[0.2em] flex items-center gap-3 uppercase">
                      <Shield size={16} className="text-purple-400" /> Security Trace
                    </h3>
                    <button onClick={() => setShowAlerts(false)} className="text-slate-500 hover:text-slate-300 transition-colors">
                      <X size={16} />
                    </button>
                  </div>
                  
                  <div className="space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar pr-2">
                    {alerts.length === 0 ? (
                      <div className="py-20 text-center flex flex-col items-center justify-center opacity-40">
                         <Activity size={32} className="mb-4 text-slate-700" />
                         <p className="text-xs font-bold tracking-widest uppercase">No Breaches Logged</p>
                      </div>
                    ) : (
                      alerts.map(a => (
                        <div key={a.id} className={`p-5 rounded-2xl border transition-all ${a.status === "active" ? "bg-rose-500/5 border-rose-500/20" : "bg-white/2 border-white/5 opacity-60"}`}>
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className={`p-2.5 rounded-xl ${a.status === "active" ? "bg-rose-500/20 text-rose-400" : "bg-white/5 text-slate-500"}`}>
                                {a.type === "critical" ? <AlertCircle size={14} /> : <AlertTriangle size={14} />}
                              </div>
                              <div>
                                <h4 className="text-[11px] font-black text-slate-100 tracking-wide uppercase">{a.title}</h4>
                                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-[0.15em] mt-1">{a.param} · {a.alertId}</p>
                              </div>
                            </div>
                            <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${a.status === "active" ? "bg-rose-500/20 text-rose-400" : "bg-white/5 text-slate-500"}`}>
                              {a.status}
                            </span>
                          </div>
                          <div className="text-sm font-['Space_Grotesk'] font-bold text-slate-300 mb-5 flex items-baseline gap-2 bg-black/20 p-3 rounded-xl border border-white/5">
                             <span className="text-[10px] text-slate-500 uppercase tracking-widest flex-1">Measured:</span>
                             <span className="text-rose-400 text-xl font-bold">{a.value}</span> 
                             <span className="text-[9px] text-slate-600 uppercase font-bold">vs {a.threshold} limit</span>
                          </div>
                          
                          {role === "Admin" && a.status === "active" && (
                            <div className="flex gap-3">
                              <button onClick={() => acknowledgeAlert(a.id)} className="flex-1 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] rounded-xl transition-all">
                                Acknowledge
                              </button>
                              <button onClick={() => rectifyAlert(a.id, a.param)} className="flex-1 py-2 bg-gradient-to-r from-purple-600 to-rose-600 text-[9px] font-black text-white uppercase tracking-[0.2em] rounded-xl transition-all shadow-lg shadow-purple-900/40">
                                Rectify
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Vertical Divider */}
            <div className="w-px h-8 bg-white/5 hidden sm:block" />

            {/* User Profile Badge */}
            <div className="hidden sm:flex items-center gap-3 bg-white/5 border border-white/5 rounded-xl px-4 py-2 backdrop-blur-md shadow-lg shadow-black/20 ring-1 ring-white/5">
              <div className={`p-1.5 rounded-lg ${role === "Admin" ? "bg-purple-500/20 text-purple-400" : "bg-emerald-500/20 text-emerald-400"}`}>
                {role === "Admin" ? <Shield size={14} /> : <User size={14} />}
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black tracking-widest text-slate-100 uppercase leading-none">
                  {role === "Admin" ? "Terminal Admin" : "Lab Observer"}
                </span>
                <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-1 opacity-70">
                  {role} Sector Alpha
                </span>
              </div>
            </div>

            {/* Admin Controls */}
            {role === "Admin" && (
              <button
                onClick={openSettings}
                className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/5 text-slate-400 hover:text-purple-400 rounded-xl transition-all group"
                title="System Configuration"
              >
                <Sliders size={18} className="group-rotate-90 transition-transform duration-500" />
              </button>
            )}

            {/* Logout Control */}
            <button
              onClick={() => logout(addToast)}
              className="p-2.5 bg-white/5 hover:bg-rose-500/10 border border-white/5 text-slate-400 hover:text-rose-400 rounded-xl transition-all"
              title="Terminate Session"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-10 p-6 space-y-6 max-w-screen-2xl mx-auto">
        {children}
      </div>
    </div>
  );
};

export default DashboardLayout;
