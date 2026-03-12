import { ChevronUp, ChevronDown, AlertCircle } from "lucide-react";
import { 
  AreaChart as RechartsAreaChart, 
  Area as RechartsArea, 
  YAxis as RechartsYAxis, 
  ResponsiveContainer as RechartsResponsiveContainer 
} from "recharts";

const MetricCard = ({ 
  metricKey, 
  label, 
  unit, 
  icon: Icon, 
  color, 
  glow, 
  min, 
  max, 
  currentVal, 
  isBreached, 
  trend, 
  chartData 
}) => {
  const { up, pct } = trend;
  const range = max - min;
  const pctPos = Math.min(100, Math.max(0, ((currentVal - min) / range) * 100));
  const breached = isBreached(metricKey);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border backdrop-blur-xl transition-all duration-300 transform hover:-translate-y-2 group ${
        breached
          ? "border-[#FF003C]/50 bg-[#FF003C]/5 shadow-[0_0_40px_rgba(255,0,60,0.15)]"
          : "border-white/5 bg-zinc-900/40 hover:border-white/10 hover:shadow-[0_8px_30px_rgb(0,0,0,0.5)]"
      }`}
    >
      {/* Plasma Flow Orb */}
      <div
        className="absolute top-0 right-0 w-40 h-40 rounded-full blur-[80px] opacity-20 pointer-events-none transition-colors duration-1000"
        style={{ background: breached ? "#FF003C" : color, transform: "translate(30%,-30%)" }}
      />

      <div className="relative p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-[10px] text-slate-500 tracking-[0.2em] uppercase mb-2 font-bold">{label}</p>
            <div className="flex items-end gap-2">
              <span
                className="text-5xl font-['Space_Grotesk'] font-bold tabular-nums tracking-tighter transition-all duration-500"
                style={{ 
                  color: breached ? "#FF003C" : color, 
                  filter: `drop-shadow(0 0 12px ${breached ? "rgba(255,0,60,0.5)" : glow})` 
                }}
              >
                {currentVal}
              </span>
              <span className="text-slate-500 text-sm mb-2 font-semibold lowercase">{unit}</span>
            </div>
          </div>
          <div className={`p-3 rounded-2xl transition-all duration-500 ${breached ? "bg-[#FF003C]/20 border border-[#FF003C]/40" : "bg-white/5 border border-white/10 group-hover:bg-white/10 group-hover:border-white/20"}`}>
            {breached
              ? <AlertCircle size={24} className="text-[#FF003C] animate-pulse" />
              : <Icon size={24} style={{ color }} />
            }
          </div>
        </div>

        {/* Trend */}
        <div className={`flex items-center gap-1 text-xs mb-4 font-medium ${up ? "text-emerald-400" : "text-red-400"}`}>
          {up ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          <span>{pct}% from last</span>
        </div>

        {/* Mini Graph */}
        <div className="h-16 w-full mb-4 -mx-1" style={{ minWidth: 100, minHeight: 64 }}>
          <RechartsResponsiveContainer width="100%" height={64}>
            <RechartsAreaChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={`grad-${metricKey}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.4} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <RechartsYAxis domain={['dataMin', 'dataMax']} hide />
              <RechartsArea 
                type="monotone" 
                dataKey={metricKey} 
                stroke={color} 
                strokeWidth={2} 
                fill={`url(#grad-${metricKey})`} 
                isAnimationActive={false} 
              />
            </RechartsAreaChart>
          </RechartsResponsiveContainer>
        </div>

        {/* Progress bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-[10px] text-slate-500 font-medium">
            <span>{min}{unit}</span>
            <span className="opacity-70">SAFE RANGE</span>
            <span>{max}{unit}</span>
          </div>
          <div className="relative h-2 bg-slate-800/80 rounded-full overflow-hidden border border-slate-700/50">
            {/* out of bounds visual guides */}
            <div
              className="absolute inset-y-0 left-0 transition-all duration-700"
              style={{
                width: `${((min - (min - range * 0.2)) / (range * 1.4)) * 100}%`,
                background: "#0f172a"
              }}
            />
            {/* safe zone highlight */}
            <div className="absolute inset-y-0 opacity-40 transition-colors" style={{ left: "14.3%", right: "14.3%", background: color }} />
            {/* current value indicator marker */}
            <div
              className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-slate-900 transition-all duration-700 shadow-xl"
              style={{
                left: `calc(${pctPos * 0.72 + 14}% - 8px)`,
                background: breached ? "#ef4444" : color,
                boxShadow: `0 0 10px ${breached ? "#ef4444" : color}`
              }}
            />
          </div>
        </div>

        {/* Status chip */}
        <div className={`mt-4 inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-full border ${breached ? "bg-red-500/10 text-red-400 border-red-500/20" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${breached ? "bg-red-400 animate-ping" : "bg-emerald-400"}`} />
          {breached ? "OUT OF RANGE" : "NOMINAL"}
        </div>
      </div>
    </div>
  );
};

export default MetricCard;
