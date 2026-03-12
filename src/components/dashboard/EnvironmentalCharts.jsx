import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, ReferenceLine 
} from "recharts";

const EnvironmentalCharts = ({ chartData, limits }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
      {/* Chart A: Temp + Humidity */}
      <div className="lg:col-span-3 bg-zinc-900/40 border border-white/5 rounded-2xl backdrop-blur-xl p-5 shadow-xl shadow-black/40">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-sm font-['Space_Grotesk'] font-bold text-slate-100 tracking-wide">Environment History</h3>
            <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider font-bold">24-hour Rolling Analytics · Plasma Flux</p>
          </div>
          <div className="flex gap-4 text-[10px] font-bold tracking-widest uppercase">
            <span className="flex items-center gap-1.5 text-rose-400 bg-rose-400/10 px-2 py-1 rounded-md border border-rose-400/20"><span className="w-2 h-2 rounded-full bg-rose-400" /> Temperature</span>
            <span className="flex items-center gap-1.5 text-purple-400 bg-purple-400/10 px-2 py-1 rounded-md border border-purple-400/20"><span className="w-2 h-2 rounded-full bg-purple-400" /> Humidity</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={240} style={{ minWidth: 200, minHeight: 180 }}>
          <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FF6B6B" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#FF6B6B" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorHumid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#A855F7" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#A855F7" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} vertical={false} />
            <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#94a3b8", fontWeight:600 }} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={30} />
            <YAxis tick={{ fontSize: 10, fill: "#94a3b8", fontWeight:600 }} tickLine={false} axisLine={false} />
            <Tooltip
              formatter={(value, name) => [
                `${value} ${name === 'temp' ? '°C' : name === 'humidity' ? '%RH' : 'Pa'}`,
                name === 'temp' ? 'Temperature' : name === 'humidity' ? 'Humidity' : 'Pressure'
              ]}
              contentStyle={{ backgroundColor: 'rgba(9, 9, 11, 0.9)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(12px)', color: '#f8fafc', boxShadow: '0 10px 30px rgba(0,0,0,0.6)' }}
              labelStyle={{ color: "#94a3b8", marginBottom: 6, fontWeight: "bold", fontFamily: 'Space Grotesk' }}
              itemStyle={{ padding: "2px 0", fontWeight: "bold", fontSize: '11px' }}
            />
            <ReferenceLine y={limits.temp.min} stroke="#FF003C" strokeDasharray="4 4" strokeOpacity={0.4} label={{ value: "MIN SAFE", fill: "#FF003C", fontSize: 8, fontWeight: 'bold', position: 'insideBottomLeft' }} />
            <ReferenceLine y={limits.temp.max} stroke="#FF003C" strokeDasharray="4 4" strokeOpacity={0.4} label={{ value: "MAX SAFE", fill: "#FF003C", fontSize: 8, fontWeight: 'bold', position: 'insideTopLeft' }} />
            <Area type="monotone" dataKey="temp" stroke="#FF6B6B" strokeWidth={3} fill="url(#colorTemp)" activeDot={{ r: 6, strokeWidth: 0, fill: "#ffffff" }} />
            <Area type="monotone" dataKey="humidity" stroke="#A855F7" strokeWidth={3} fill="url(#colorHumid)" activeDot={{ r: 6, strokeWidth: 0, fill: "#ffffff" }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Chart B: Pressure */}
      <div className="lg:col-span-2 bg-zinc-900/40 border border-white/5 rounded-2xl backdrop-blur-xl p-5 shadow-xl shadow-black/40">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-sm font-['Space_Grotesk'] font-bold text-slate-100 tracking-wide">Diff Pressure</h3>
            <p className="text-xs text-slate-500 mt-1">Pascal (Pa)</p>
          </div>
          <span className="text-xs text-violet-400 bg-violet-400/10 px-2 py-1 rounded-md border border-violet-400/20 flex items-center gap-1.5 font-medium"><span className="w-2.5 h-2.5 rounded-full bg-violet-400" /> Pressure</span>
        </div>
        <ResponsiveContainer width="100%" height={240} style={{ minWidth: 200, minHeight: 180 }}>
          <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPress" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#B1FB17" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#B1FB17" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} vertical={false} />
            <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#94a3b8", fontWeight: 600 }} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={40} />
            <YAxis tick={{ fontSize: 10, fill: "#94a3b8", fontWeight: 600 }} tickLine={false} axisLine={false} domain={['dataMin - 1', 'dataMax + 1']} />
            <Tooltip
              formatter={(value, name) => [`${value} Pa`, 'Pressure']}
              contentStyle={{ backgroundColor: 'rgba(9, 9, 11, 0.9)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(12px)', color: '#f8fafc', boxShadow: '0 10px 30px rgba(0,0,0,0.6)' }}
              labelStyle={{ color: "#94a3b8", marginBottom: 6, fontWeight: "bold", fontFamily: 'Space Grotesk' }}
              itemStyle={{ padding: "2px 0", color: "#B1FB17", fontWeight: "bold", fontSize: '11px' }}
            />
            <ReferenceLine y={limits.pressure.min} stroke="#FF003C" strokeDasharray="4 4" strokeOpacity={0.4} label={{ value: "MIN SAFE", fill: "#FF003C", fontSize: 8, fontWeight: 'bold', position: 'insideBottomLeft' }} />
            <ReferenceLine y={limits.pressure.max} stroke="#FF003C" strokeDasharray="4 4" strokeOpacity={0.4} label={{ value: "MAX SAFE", fill: "#FF003C", fontSize: 8, fontWeight: 'bold', position: 'insideTopLeft' }} />
            <Area type="monotone" dataKey="pressure" stroke="#B1FB17" strokeWidth={3} fill="url(#colorPress)" activeDot={{ r: 6, strokeWidth: 0, fill: "#ffffff" }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default EnvironmentalCharts;
