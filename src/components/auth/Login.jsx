import { useState } from 'react';
import { Shield, ArrowRight, Lock, User, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Login = ({ addToast }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login, loginError, isAuthenticating } = useAuth();

  const handleSubmit = (e) => {
    e.preventDefault();
    login(username, password, addToast);
  };

  return (
    <>
      {isAuthenticating && (
        <div className="fixed inset-0 z-[100] bg-[#09090b] flex flex-col items-center justify-center animate-fade-in group">
          <div className="relative">
            <Loader2 size={48} className="text-purple-500 animate-spin mb-6 drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]" />
            <div className="absolute inset-0 bg-purple-500/20 blur-xl rounded-full animate-pulse" />
          </div>
          <p className="text-xs font-['Space_Grotesk'] font-bold tracking-[0.4em] text-slate-100 uppercase animate-pulse">
            Authenticating connection...
          </p>
        </div>
      )}

      <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-6 relative overflow-hidden">
        {/* Aurora Background Effects - Matching the main App */}
        <div className="fixed top-0 left-0 w-[800px] h-[800px] bg-purple-900/10 blur-[150px] rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0" />
        <div className="fixed bottom-0 right-0 w-[800px] h-[800px] bg-teal-900/10 blur-[150px] rounded-full translate-x-1/2 translate-y-1/2 pointer-events-none z-0" />

        <div className="relative z-10 w-full max-w-md">
          <div className="bg-zinc-900/40 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-[0_20px_50px_rgba(0,0,0,0.6)] animate-fade-in">
            {/* Header Icon */}
            <div className="flex flex-col items-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-zinc-950 border border-white/5 flex items-center justify-center shadow-lg shadow-purple-500/20 mb-4 group ring-1 ring-purple-500/30">
                <Shield className="text-purple-500 w-8 h-8 drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]" />
              </div>
              <h1 className="text-lg font-['Space_Grotesk'] font-bold tracking-[0.3em] text-white uppercase text-center">
                SYSTEM ACCESS TERMINAL
              </h1>
              <p className="text-[10px] text-slate-500 tracking-wider uppercase font-semibold mt-2 text-center">
                Enter credentials to access Lab Alpha monitoring.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Username Field */}
              <div className="group">
                <div className="flex items-center gap-3 px-1 border-b border-zinc-700 transition-all duration-300 focus-within:border-rose-400 group-hover:border-zinc-500">
                  <User size={16} className="text-zinc-500" />
                  <input
                    type="text"
                    placeholder="USERNAME"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-transparent py-3 text-sm font-['Space_Grotesk'] tracking-widest text-slate-100 placeholder:text-zinc-600 outline-none uppercase"
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="group">
                <div className="flex items-center gap-3 px-1 border-b border-zinc-700 transition-all duration-300 focus-within:border-purple-500 group-hover:border-zinc-500">
                  <Lock size={16} className="text-zinc-500" />
                  <input
                    type="password"
                    placeholder="PASSWORD"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-transparent py-3 text-sm font-['Space_Grotesk'] tracking-widest text-slate-100 placeholder:text-zinc-600 outline-none"
                    required
                  />
                </div>
              </div>

              {/* Error Message */}
              {loginError && (
                <div className="text-rose-400 text-[10px] font-black tracking-widest uppercase animate-pulse text-center bg-rose-500/10 py-2 rounded-lg border border-rose-500/20">
                  Access Denied: {loginError}
                </div>
              )}

              {/* Authenticate Button */}
              <button
                type="submit"
                className="w-full group relative overflow-hidden bg-zinc-950 border border-white/5 hover:border-purple-500/50 rounded-xl py-4 transition-all duration-500 shadow-lg shadow-black/40"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-rose-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative flex items-center justify-center gap-3">
                  <span className="text-[10px] font-black tracking-[0.3em] text-white uppercase group-hover:text-purple-400 transition-colors">
                    AUTHENTICATE
                  </span>
                  <ArrowRight size={14} className="text-white group-hover:text-purple-400 transition-all duration-500 transform group-hover:translate-x-1" />
                </div>
              </button>
            </form>

            {/* Footer Info */}
            <div className="mt-8 flex justify-center items-center gap-4">
              <div className="h-px bg-zinc-800 flex-1" />
              <span className="text-[8px] text-zinc-600 font-bold tracking-widest uppercase">Encryption Active</span>
              <div className="h-px bg-zinc-800 flex-1" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
