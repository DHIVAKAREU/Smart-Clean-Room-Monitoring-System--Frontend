import { useState, useEffect, useRef, useCallback } from "react";
import { 
  BarChart2, Map, Calendar, Download, ChevronDown, ChevronUp, X, Activity, Thermometer, Droplets, Gauge, Minus, Plus, List, Shield, Sliders
} from "lucide-react";
import MetricCard from "../components/dashboard/MetricCard";
import EnvironmentalCharts from "../components/dashboard/EnvironmentalCharts";
import DashboardLayout from "../components/layout/DashboardLayout";
import { useAuth } from "../context/AuthContext";

const generateTimeLabels = () => {
  const labels = [];
  const now = new Date();
  for (let i = 23; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 3600000);
    labels.push(`${String(d.getHours()).padStart(2, "0")}:00`);
  }
  return labels;
};

const generateHistory = (base, variance, count = 24) =>
  Array.from({ length: count }, () => +(base + (Math.random() - 0.5) * variance * 2).toFixed(2));

const timeLabels = generateTimeLabels();

const initHistory = () => ({
  temp: generateHistory(20, 1.5),
  humidity: generateHistory(40, 8),
  pressure: generateHistory(12.5, 2),
});

const Home = ({ addToast }) => {
  const { role } = useAuth();
  const [time, setTime] = useState(new Date());
  const [alerts, setAlerts] = useState([]);
  const [showAlerts, setShowAlerts] = useState(false);
  const [limits, setLimits] = useState({
    temp: { min: 18, max: 22 },
    humidity: { min: 30, max: 50 },
    pressure: { min: 10, max: 15 },
  });
  const [draftLimits, setDraftLimits] = useState(null);
  const [current, setCurrent] = useState({ temp: 20, humidity: 40, pressure: 12.5 });
  const [prev, setPrev] = useState({ temp: 20, humidity: 40, pressure: 12.5 });
  const [history, setHistory] = useState(initHistory());
  const [toasts, setToasts] = useState([]); // Internal toasts for simulation
  const [showSettings, setShowSettings] = useState(false);
  const [viewMode, setViewMode] = useState("Charts");
  
  const [auditLogs, setAuditLogs] = useState([
    { id: 101, time: new Date(Date.now() - 45 * 60000), msg: "System initialization sequence completed successfully." },
    { id: 102, time: new Date(Date.now() - 32 * 60000), msg: "Admin updated Humidity Max Threshold to 50%RH" },
    { id: 103, time: new Date(Date.now() - 15 * 60000), msg: "Routine calibration performed on Sensor T-01 (Zone A)." },
    { id: 104, time: new Date(Date.now() - 8 * 60000), msg: "Admin acknowledged critical Temperature alert (CR-42)." }
  ]);
  
  const [predictiveAlerts, setPredictiveAlerts] = useState([]);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const stateRef = useRef({ limits, alerts });

  useEffect(() => {
    stateRef.current = { limits, alerts };
  }, [limits, alerts]);

  // Data Simulation Logic
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent(c => {
        const next = {
          temp: +(c.temp + (Math.random() - 0.5) * 0.8).toFixed(2),
          humidity: +(c.humidity + (Math.random() - 0.5) * 2).toFixed(2),
          pressure: +(c.pressure + (Math.random() - 0.5) * 0.6).toFixed(2),
        };
        setPrev(c);

        setHistory(h => ({
          temp: [...h.temp.slice(1), next.temp],
          humidity: [...h.humidity.slice(1), next.humidity],
          pressure: [...h.pressure.slice(1), next.pressure],
        }));

        const { limits: lim, alerts: currentAlerts } = stateRef.current;
        let nextAlerts = [...currentAlerts];
        let alertsChanged = false;

        const checks = [
          { key: "temp", label: "Temperature", unit: "°C", val: next.temp, ...lim.temp },
          { key: "humidity", label: "Humidity", unit: "%RH", val: next.humidity, ...lim.humidity },
          { key: "pressure", label: "Pressure", unit: "Pa", val: next.pressure, ...lim.pressure },
        ];

        checks.forEach(({ key, label, unit, val, min, max }) => {
          if (val < min || val > max) {
            const isCritical = val < min;
            const threshold = isCritical ? min : max;
            const type = isCritical ? "critical" : "warning";
            const paramKey = key.toLowerCase();
            
            const existingIndex = nextAlerts.findIndex(a => a.param === paramKey && (a.status === "active" || a.status === "acknowledged"));
            
            if (existingIndex >= 0) {
              nextAlerts[existingIndex] = {
                ...nextAlerts[existingIndex],
                value: val,
                time: new Date()
              };
              alertsChanged = true;
            } else {
              alertsChanged = true;
              const title = isCritical ? `${label} below critical threshold` : `${label} approaching upper limit`;
              const msg = isCritical
                ? `CRITICAL: ${label} dropped below ${min}${unit} (${val}${unit})`
                : `WARNING: ${label} exceeded ${max}${unit} (${val}${unit})`;
              
              if (addToast) addToast(msg, type);
              
              nextAlerts.unshift({
                id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
                alertId: `CR-${String(Math.floor(Math.random() * 90) + 10)}`,
                title,
                param: paramKey,
                value: val,
                threshold,
                type, 
                status: "active",
                time: new Date() 
              });
            }
          }
        });

        if (alertsChanged) {
          setAlerts(nextAlerts.slice(0, 20));
        }

        // Mock predictive intelligence
        if (Math.random() < 0.05 && currentAlerts.length === 0) { 
            const params = ["temp", "humidity", "pressure"];
            const param = params[Math.floor(Math.random() * params.length)];
            const timeToBreach = Math.floor(Math.random() * 10) + 2; 
            const upOrDown = Math.random() > 0.5 ? "upward" : "downward";
            const valObj = lim[param];
            const target = upOrDown === "upward" ? valObj.max : valObj.min;
            const paramName = param === "temp" ? "Temperature" : param === "humidity" ? "Humidity" : "Pressure";
            const valExt = param === "temp" ? "°C" : param === "humidity" ? "%" : "Pa";
            const msg = `${paramName} trending ${upOrDown}. Projected to breach ${target}${valExt} in approx. ${timeToBreach} mins.`;
            
            if (addToast) addToast(`⚠️ Predictive Alert: ${paramName} trending ${upOrDown}.`, "warning");
            setPredictiveAlerts(p => [{ id: Date.now(), msg }, ...p].slice(0, 3));
        }

        return next;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [addToast, setAlerts]);

  const isBreached = useCallback((key) => {
    const v = current[key];
    const { min, max } = limits[key];
    return v < min || v > max;
  }, [current, limits]);

  const chartData = timeLabels.map((t, i) => ({
    time: t,
    temp: history.temp[i],
    humidity: history.humidity[i],
    pressure: history.pressure[i],
  }));

  const globalSafe = !["temp", "humidity", "pressure"].some(isBreached);
  const unreadCount = alerts.filter(a => a.status === 'active').length;

  const acknowledgeAlert = (id) => {
    setAlerts(a => a.map(alert => alert.id === id ? { ...alert, status: "acknowledged" } : alert));
  };

  const rectifyAlert = (id) => {
    setAlerts(a => {
      const alertToRectify = a.find(alert => alert.id === id);
      if (alertToRectify) {
        const paramStr = alertToRectify.param;
        if (limits[paramStr]) {
          const safeValue = +((limits[paramStr].min + limits[paramStr].max) / 2).toFixed(2);
          setCurrent(c => ({ ...c, [paramStr]: safeValue }));
          setPrev(p => ({ ...p, [paramStr]: safeValue }));
          setHistory(h => {
            const historyArray = [...h[paramStr]];
            historyArray[historyArray.length - 1] = safeValue;
            return { ...h, [paramStr]: historyArray };
          });
        }
      }
      return a.filter(alert => alert.id !== id);
    });
    if (addToast) addToast("Alert rectified and value normalized", "resolved");
  };

  const trend = (key) => {
    const diff = current[key] - prev[key];
    const pct = prev[key] !== 0 ? Math.abs((diff / prev[key]) * 100).toFixed(1) : "0.0";
    return { up: diff >= 0, pct };
  };

  const openSettings = () => {
    setDraftLimits(JSON.parse(JSON.stringify(limits)));
    setShowSettings(true);
  };

  const saveSettings = () => {
    const newLogs = [];
    Object.keys(draftLimits).forEach(key => {
      ['min', 'max'].forEach(bound => {
        if (limits[key] && limits[key][bound] !== draftLimits[key][bound]) {
            const paramName = key === "temp" ? "Temperature" : key === "humidity" ? "Humidity" : "Pressure";
            newLogs.push({
                id: Date.now() + Math.random(),
                time: new Date(),
                msg: `Admin updated ${paramName} ${bound === 'min' ? 'Min' : 'Max'} Threshold to ${draftLimits[key][bound]}`
            });
        }
      });
    });
    if (newLogs.length > 0) {
        setAuditLogs(prev => [...newLogs, ...prev].slice(0, 50));
    }
    
    setLimits(draftLimits);
    setShowSettings(false);
    if (addToast) addToast("Configuration saved successfully", "resolved");
  };

  const adjustDraft = (key, bound, delta) => {
    setDraftLimits(d => ({
      ...d,
      [key]: { ...d[key], [bound]: +(d[key][bound] + delta).toFixed(1) }
    }));
  };

  const exportData = () => {
    const headers = "Time,Temperature (°C),Humidity (%RH),Pressure (Pa)\n";
    const csvContent = chartData.map(row => `${row.time},${row.temp},${row.humidity},${row.pressure}`).join("\n");
    const blob = new Blob([headers + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `cleanroom_data_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (addToast) addToast("Report generated and downloaded successfully.", "resolved");
  };

  const metrics = [
    {
      key: "temp",
      label: "TEMPERATURE",
      unit: "°C",
      icon: Thermometer,
      color: "#FF6B6B",
      glow: "rgba(255, 107, 107, 0.4)",
      min: limits.temp.min,
      max: limits.temp.max
    },
    {
      key: "humidity",
      label: "HUMIDITY",
      unit: "%RH",
      icon: Droplets,
      color: "#A855F7",
      glow: "rgba(168, 85, 247, 0.4)",
      min: limits.humidity.min,
      max: limits.humidity.max
    },
    {
      key: "pressure",
      label: "DIFF PRESSURE",
      unit: "Pa",
      icon: Gauge,
      color: "#B1FB17",
      glow: "rgba(177, 251, 23, 0.4)",
      min: limits.pressure.min,
      max: limits.pressure.max
    }
  ];

  return (
    <DashboardLayout
      time={time}
      globalSafe={globalSafe}
      unreadCount={unreadCount}
      showAlerts={showAlerts}
      setShowAlerts={setShowAlerts}
      alerts={alerts}
      role={role}
      acknowledgeAlert={acknowledgeAlert}
      rectifyAlert={rectifyAlert}
      openSettings={openSettings}
      addToast={addToast}
    >
      {/* METRIC CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {metrics.map((m) => (
          <MetricCard
            key={m.key}
            metricKey={m.key}
            label={m.label}
            unit={m.unit}
            icon={m.icon}
            color={m.color}
            glow={m.glow}
            min={m.min}
            max={m.max}
            currentVal={current[m.key]}
            isBreached={isBreached}
            trend={trend(m.key)}
            chartData={chartData}
          />
        ))}
      </div>

      {/* VIEW CONTROLS & EXPORT */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 relative z-10 mt-8">
          <div className="flex bg-white/5 p-1 rounded-xl border border-white/10 backdrop-blur-sm shadow-xl shadow-black/20">
          <button 
            onClick={() => setViewMode("Charts")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === "Charts" ? "bg-rose-500/20 text-rose-400 shadow-lg shadow-rose-900/20" : "text-slate-400 hover:text-slate-200 hover:bg-white/5"}`}
          >
            <BarChart2 size={16} /> Charts
          </button>
          <button 
            onClick={() => setViewMode("Floor Plan")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === "Floor Plan" ? "bg-purple-500/20 text-purple-400 shadow-lg shadow-purple-900/20" : "text-slate-400 hover:text-slate-200 hover:bg-white/5"}`}
          >
            <Map size={16} /> Floor Plan
          </button>
        </div>
        
        <div className="flex items-center gap-3">
           <div className="flex items-center gap-2 bg-white/5 border border-white/5 rounded-xl px-4 py-2 text-[10px] font-black tracking-widest text-slate-400 backdrop-blur-sm cursor-pointer hover:border-white/10 hover:text-slate-200 transition-all uppercase">
              <Calendar size={14} className="text-rose-500" />
              <span className="hidden sm:inline">Temporal Range</span>
              <ChevronDown size={14} className="text-slate-600 ml-1" />
           </div>
           <button 
              onClick={exportData}
              className="flex items-center gap-2 bg-gradient-to-r from-purple-600/20 to-rose-600/20 border border-purple-500/30 text-purple-400 hover:from-purple-600/30 hover:to-rose-600/30 px-5 py-2 rounded-xl text-[10px] font-black tracking-widest uppercase transition-all shadow-lg"
            >
              <Download size={14} /> <span className="hidden sm:inline">Export Flux</span>
           </button>
        </div>
      </div>

      {/* PREDICTIVE INSIGHTS BANNER */}
      {predictiveAlerts.length > 0 && (
          <div className="mb-6 bg-gradient-to-r from-rose-950/40 to-zinc-900/40 border border-rose-500/20 backdrop-blur-xl rounded-2xl p-4 flex items-start gap-4 shadow-xl shadow-black/40">
              <div className="p-2 bg-rose-500/20 rounded-lg shrink-0">
                  <Activity size={20} className="text-rose-400 animate-pulse" />
              </div>
              <div className="flex-1">
                  <h4 className="text-sm font-['Space_Grotesk'] font-bold text-rose-400 flex items-center gap-2 mb-1">
                      AI Predictive Insights <span className="text-[10px] bg-rose-500/20 text-rose-400 px-2 py-0.5 rounded-full uppercase tracking-widest hidden sm:inline font-bold">Active</span>
                  </h4>
                  <div className="space-y-1">
                      {predictiveAlerts.map(pa => (
                          <p key={pa.id} className="text-sm text-rose-100/90 font-medium font-['Inter']">⚠️ {pa.msg}</p>
                      ))}
                  </div>
              </div>
              <button onClick={() => setPredictiveAlerts([])} className="text-slate-500 hover:text-slate-300 transition-colors"><X size={18} /></button>
          </div>
      )}

      {/* MAIN VIEW AREA */}
      {viewMode === "Floor Plan" ? (
          <div className="bg-zinc-900/40 border border-white/5 rounded-2xl backdrop-blur-xl p-8 shadow-xl shadow-black/40 mb-6 relative flex flex-col items-center justify-center min-h-[400px]">
              <h3 className="text-sm font-['Space_Grotesk'] font-bold text-slate-100 tracking-wide self-start mb-6 w-full flex items-center gap-2"><Map size={18} className="text-purple-400"/> Zone A-Alpha Blueprint</h3>
              
              {/* CSS Blueprint */}
              <div className="relative w-full max-w-3xl aspect-[2/1] border-2 border-purple-500/20 rounded-lg p-2 bg-purple-950/10 overflow-hidden shadow-[inset_0_0_50px_rgba(168,85,247,0.05)]">
                   {/* Grid Background Pattern */}
                   <div className="absolute inset-0" style={{ backgroundImage: "linear-gradient(rgba(168, 85, 247, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(168, 85, 247, 0.05) 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
                   
                   <div className="absolute inset-2 border border-purple-500/20 grid grid-cols-3 grid-rows-2 gap-2">
                      {/* Main Clean Room */}
                      <div className="border border-purple-400/20 col-span-2 row-span-2 relative bg-zinc-950/40 backdrop-blur-sm">
                           <span className="absolute bottom-3 right-4 text-[10px] text-purple-300/40 uppercase tracking-[.25em] font-bold">Primary Chamber</span>
                           <div className="absolute top-[30%] left-[30%] flex flex-col items-center gap-1.5 transform hover:scale-110 transition-transform">
                               <div className={`w-5 h-5 rounded-full border-2 border-[#09090b] ${isBreached('temp') ? 'bg-[#FF003C] shadow-[0_0_20px_rgba(255,0,60,0.8)] animate-pulse' : 'bg-[#FF6B6B] shadow-[0_0_20px_rgba(255,107,107,0.5)]'}`} />
                               <span className="text-[10px] font-bold text-slate-300 bg-[#09090b]/80 px-2 py-0.5 rounded border border-white/10 backdrop-blur-md shadow-lg">T-01</span>
                           </div>
                           <div className="absolute top-[60%] left-[70%] flex flex-col items-center gap-1.5 transform hover:scale-110 transition-transform">
                               <div className={`w-5 h-5 rounded-full border-2 border-[#09090b] ${isBreached('humidity') ? 'bg-[#FF003C] shadow-[0_0_20px_rgba(255,0,60,0.8)] animate-pulse' : 'bg-[#A855F7] shadow-[0_0_20px_rgba(168,85,247,0.5)]'}`} />
                               <span className="text-[10px] font-bold text-slate-300 bg-[#09090b]/80 px-2 py-0.5 rounded border border-white/10 backdrop-blur-md shadow-lg">H-02</span>
                           </div>
                      </div>
                      <div className="border border-purple-400/20 relative bg-zinc-950/20 backdrop-blur-sm">
                           <span className="absolute bottom-2 right-3 text-[10px] text-purple-300/40 uppercase tracking-widest font-bold font-['Space_Grotesk']">Airlock</span>
                      </div>
                      <div className="border border-purple-400/20 relative bg-zinc-950/20 backdrop-blur-sm">
                           <span className="absolute bottom-2 right-3 text-[10px] text-purple-300/40 uppercase tracking-widest font-bold">Entry</span>
                           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 transform hover:scale-110 transition-transform">
                               <div className={`w-5 h-5 rounded-full border-2 border-[#09090b] ${isBreached('pressure') ? 'bg-[#FF003C] shadow-[0_0_20px_rgba(255,0,60,0.8)] animate-pulse' : 'bg-[#B1FB17] shadow-[0_0_20px_rgba(177,251,23,0.5)]'}`} />
                               <span className="text-[10px] font-bold text-slate-300 bg-[#09090b]/80 px-2 py-0.5 rounded border border-white/10 backdrop-blur-md shadow-lg">P-03</span>
                           </div>
                      </div>
                   </div>
              </div>
          </div>
      ) : (
        <EnvironmentalCharts chartData={chartData} limits={limits} />
      )}

      {/* COMPLIANCE AUDIT TRAIL */}
      {role === "Admin" && (
        <div className="mt-6 bg-zinc-900/40 border border-white/5 rounded-2xl backdrop-blur-xl p-6 shadow-xl shadow-black/40">
          <div className="flex items-center justify-between mb-4">
             <h3 className="text-sm font-['Space_Grotesk'] font-bold text-slate-100 tracking-wide flex items-center gap-2"><List size={18} className="text-slate-400"/> System Activity Logs</h3>
             <span className="text-[10px] font-bold bg-white/5 text-slate-400 px-2 py-0.5 rounded border border-white/10 uppercase tracking-widest">{auditLogs.length} Records</span>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-2">
            {auditLogs.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-sm">No recent activity detected. Adjust parameters in settings to track activity logs.</div>
            ) : (
                auditLogs.map(log => (
                    <div key={log.id} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-3 rounded-xl bg-white/2 border border-white/5 text-sm text-slate-300 hover:bg-white/5 transition-colors">
                        <span className="text-[10px] text-slate-500 font-bold shrink-0 bg-white/5 px-2 py-0.5 rounded border border-white/10">{log.time.toLocaleTimeString()}</span>
                        <div className="flex-1 font-['Inter']">
                            {log.msg.includes('Admin') ? (
                                <span className="inline-flex items-center gap-1.5"><Shield size={14} className="text-purple-400" /> {log.msg}</span>
                            ) : log.msg}
                        </div>
                    </div>
                ))
            )}
          </div>
        </div>
      )}

      {/* SETTINGS MODAL (Admin only) - Simplified for this component */}
      {showSettings && draftLimits && (
        <div className="fixed inset-0 z-[70] flex items-center justify-end">
          <div className="absolute inset-0 bg-[#09090b]/80 backdrop-blur-xl transition-opacity" onClick={() => setShowSettings(false)} />
          <div className="relative h-full w-full max-w-md bg-[#09090b] border-l border-white/5 shadow-2xl flex flex-col animate-in slide-in-from-right duration-500">
            {/* Modal header */}
            <div className="flex items-center justify-between p-8 border-b border-white/5 bg-white/2">
              <div>
                <h2 className="text-xl font-['Space_Grotesk'] font-bold text-white tracking-widest flex items-center gap-3 uppercase">
                  <Sliders size={20} className="text-purple-400" /> Flux Control
                </h2>
                <p className="text-[10px] text-slate-500 mt-2 font-bold uppercase tracking-wider">Configure systemic threshold plasma bounds</p>
              </div>
              <button onClick={() => setShowSettings(false)} className="p-2.5 hover:bg-white/5 rounded-xl transition-all bg-white/5 border border-white/10">
                <X size={18} className="text-slate-400" />
              </button>
            </div>

            {/* Modal body */}
            <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
              {[
                { key: "temp", label: "TEMPERATURE", unit: "°C", color: "#FF6B6B", icon: Thermometer, step: 0.5 },
                { key: "humidity", label: "HUMIDITY", unit: "%RH", color: "#A855F7", icon: Droplets, step: 1 },
                { key: "pressure", label: "DIFF PRESSURE", unit: "Pa", color: "#B1FB17", icon: Gauge, step: 0.5 },
              ].map(({ key, label, unit, color, icon: Icon, step }) => (
                <div key={key} className="bg-white/2 border border-white/5 rounded-2xl p-6 space-y-6 shadow-inner relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:bg-white/10 transition-colors" />
                  
                  <div className="flex items-center gap-3 relative z-10">
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                      <Icon size={18} style={{ color }} />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 tracking-[0.2em]">{label}</span>
                      <span className="text-xs text-white block font-bold mt-0.5">{unit} THRESHOLDS</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 relative z-10">
                    {["min", "max"].map(bound => (
                      <div key={bound} className="bg-black/40 border border-white/5 rounded-2xl px-4 py-4 flex flex-col hover:border-white/10 transition-colors">
                        <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-3 flex items-center justify-between">
                          {bound} {bound === "min" ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
                        </span>
                        <div className="flex items-center justify-between">
                          <button
                            onClick={() => adjustDraft(key, bound, -step)}
                            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all text-slate-400 focus:outline-none"
                          >
                            <Minus size={14} />
                          </button>
                          <span
                            className="flex-1 text-center text-2xl font-['Space_Grotesk'] font-bold tabular-nums tracking-tighter"
                            style={{ color, filter: `drop-shadow(0 0 8px ${color}40)` }}
                          >
                            {draftLimits[key][bound]}
                          </span>
                          <button
                            onClick={() => adjustDraft(key, bound, step)}
                            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all text-slate-400 focus:outline-none"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Modal footer */}
            <div className="p-8 border-t border-white/5 bg-white/2 backdrop-blur-sm flex gap-4">
              <button
                onClick={() => setShowSettings(false)}
                className="flex-[0.4] py-4 rounded-2xl border border-white/10 text-slate-400 text-xs font-bold uppercase tracking-widest hover:bg-white/5 hover:text-white transition-all"
              >
                Cancel
              </button>
              <button
                onClick={saveSettings}
                className="flex-[0.6] py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-rose-600 text-white text-xs font-bold uppercase tracking-[0.2em] hover:opacity-90 transition-all shadow-[0_10px_30px_rgba(168,85,247,0.3)] flex justify-center items-center gap-2"
              >
                <Shield size={16} /> Sync Flux
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Home;
