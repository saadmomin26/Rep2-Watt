import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Zap, Lock, Mail, AlertCircle, ArrowRight, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter all credentials');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    const res = await login(email, password);
    setIsSubmitting(false);

    if (res.success) {
      if (res.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } else {
      setErrorMsg(res.message || 'Login failed. Please check your credentials.');
    }
  };

  const triggerQuickDemoLogin = async (role) => {
    setIsSubmitting(true);
    setErrorMsg('');
    
    const demoEmail = role === 'admin' ? 'admin@rep2watt.com' : 'member@rep2watt.com';
    const demoPass = role === 'admin' ? 'admin123' : 'member123';
    
    const res = await login(demoEmail, demoPass);
    setIsSubmitting(false);

    if (res.success) {
      navigate(role === 'admin' ? '/admin' : '/dashboard');
    } else {
      setErrorMsg('Failed to log in with demo account.');
    }
  };

  return (
    <div className="min-h-screen bg-[#070B13] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Neon Glowing Orbs */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-brand-neon/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-cyan-500/10 blur-[120px] pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md glass-card dark:border-[#1E2D4A] rounded-3xl p-8 shadow-2xl relative z-10"
      >
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-brand-neon/20 flex items-center justify-center border border-brand-neon/30 shadow-neon-glow mx-auto mb-4">
            <Zap className="w-8 h-8 text-brand-neon fill-brand-neon animate-pulse" />
          </div>
          <h1 className="text-2xl font-bold tracking-wider text-white">
            Rep<span className="text-brand-neon">2</span>Watt
          </h1>
          <p className="text-xs text-slate-400 dark:text-dark-muted mt-1.5">
            Smart Energy Generating Machine System
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="bg-rose-500/10 border border-rose-500/35 rounded-xl p-3.5 flex items-start gap-2.5 text-rose-400 text-xs font-semibold mb-6">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLoginSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Mail className="w-4.5 h-4.5" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#090D16]/50 border border-slate-700/60 focus:border-brand-neon focus:ring-1 focus:ring-brand-neon/30 text-sm text-white placeholder-slate-500 transition-all outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Password
              </label>
              <Link 
                to="/forgot-password" 
                className="text-xs font-semibold text-brand-neon hover:underline"
              >
                Forgot?
              </Link>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Lock className="w-4.5 h-4.5" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#090D16]/50 border border-slate-700/60 focus:border-brand-neon focus:ring-1 focus:ring-brand-neon/30 text-sm text-white placeholder-slate-500 transition-all outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-4 rounded-xl text-sm font-bold bg-brand-neon text-dark-bg hover:shadow-neon-glow transition-all duration-200 flex items-center justify-center gap-2 mt-4"
          >
            {isSubmitting ? (
              <div className="w-5 h-5 border-2 border-dark-bg border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <span>Secure Sign In</span>
                <ArrowRight className="w-4 h-4 text-dark-bg" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-6 text-center">
          <hr className="border-slate-800" />
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-3 bg-[#0c1424] text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            Demo Shortcuts
          </span>
        </div>

        {/* Demo Buttons */}
        <div className="grid grid-cols-2 gap-3.5 mb-6">
          <button
            onClick={() => triggerQuickDemoLogin('user')}
            disabled={isSubmitting}
            className="py-2.5 px-3.5 rounded-xl border border-brand-neon/20 hover:border-brand-neon/60 bg-brand-neon/5 hover:bg-brand-neon/10 text-xs font-semibold text-brand-neon hover:text-white transition-all flex items-center justify-center gap-1.5"
          >
            <Zap className="w-3.5 h-3.5 fill-brand-neon/35" />
            <span>Demo Member</span>
          </button>

          <button
            onClick={() => triggerQuickDemoLogin('admin')}
            disabled={isSubmitting}
            className="py-2.5 px-3.5 rounded-xl border border-cyan-500/20 hover:border-cyan-500/60 bg-cyan-500/5 hover:bg-cyan-500/10 text-xs font-semibold text-cyan-400 hover:text-white transition-all flex items-center justify-center gap-1.5"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Demo Admin</span>
          </button>
        </div>

        {/* Signup Redirect */}
        <p className="text-xs text-center text-slate-400">
          Not a member yet?{' '}
          <Link to="/signup" className="text-brand-neon font-bold hover:underline">
            Register Account
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
