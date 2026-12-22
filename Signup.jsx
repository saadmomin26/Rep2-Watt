import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Zap, Mail, Lock, User, Weight, Ruler, Calendar, Shield, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    weight: '',
    height: '',
    age: '',
    membershipPlan: 'Gold'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    const { name, email, password, weight, height, age } = formData;
    if (!name || !email || !password || !weight || !height || !age) {
      setErrorMsg('Please complete all form fields.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    const res = await register(formData);
    setIsSubmitting(false);

    if (res.success) {
      navigate('/dashboard');
    } else {
      setErrorMsg(res.message || 'Registration failed. Try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#070B13] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-brand-neon/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-cyan-500/10 blur-[120px] pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-lg glass-card rounded-3xl p-8 shadow-2xl relative z-10 my-8"
      >
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-brand-neon/20 flex items-center justify-center border border-brand-neon/30 shadow-neon-glow mx-auto mb-3">
            <Zap className="w-6 h-6 text-brand-neon fill-brand-neon animate-pulse" />
          </div>
          <h1 className="text-2xl font-bold tracking-wider text-white">
            Join Rep<span className="text-brand-neon">2</span>Watt
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Create an account to start generating electricity & saving on fees
          </p>
        </div>

        {errorMsg && (
          <div className="bg-rose-500/10 border border-rose-500/35 rounded-xl p-3 flex items-start gap-2.5 text-rose-400 text-xs font-semibold mb-5">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSignupSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Rohan Sharma"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#090D16]/50 border border-slate-700/60 focus:border-brand-neon focus:ring-1 focus:ring-brand-neon/30 text-xs text-white placeholder-slate-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="rohan@example.com"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#090D16]/50 border border-slate-700/60 focus:border-brand-neon focus:ring-1 focus:ring-brand-neon/30 text-xs text-white placeholder-slate-500 outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Secure Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleInputChange}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#090D16]/50 border border-slate-700/60 focus:border-brand-neon focus:ring-1 focus:ring-brand-neon/30 text-xs text-white placeholder-slate-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Weight (kg)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <Weight className="w-4 h-4" />
                </span>
                <input
                  type="number"
                  name="weight"
                  required
                  value={formData.weight}
                  onChange={handleInputChange}
                  placeholder="75"
                  className="w-full pl-9 pr-2 py-2.5 rounded-xl bg-[#090D16]/50 border border-slate-700/60 focus:border-brand-neon focus:ring-1 focus:ring-brand-neon/30 text-xs text-white placeholder-slate-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Height (cm)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <Ruler className="w-4 h-4" />
                </span>
                <input
                  type="number"
                  name="height"
                  required
                  value={formData.height}
                  onChange={handleInputChange}
                  placeholder="178"
                  className="w-full pl-9 pr-2 py-2.5 rounded-xl bg-[#090D16]/50 border border-slate-700/60 focus:border-brand-neon focus:ring-1 focus:ring-brand-neon/30 text-xs text-white placeholder-slate-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Age (years)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <Calendar className="w-4 h-4" />
                </span>
                <input
                  type="number"
                  name="age"
                  required
                  value={formData.age}
                  onChange={handleInputChange}
                  placeholder="24"
                  className="w-full pl-9 pr-2 py-2.5 rounded-xl bg-[#090D16]/50 border border-slate-700/60 focus:border-brand-neon focus:ring-1 focus:ring-brand-neon/30 text-xs text-white placeholder-slate-500 outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Membership tier
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Shield className="w-4 h-4" />
              </span>
              <select
                name="membershipPlan"
                value={formData.membershipPlan}
                onChange={handleInputChange}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#090D16]/50 border border-slate-700/60 focus:border-brand-neon focus:ring-1 focus:ring-brand-neon/30 text-xs text-white outline-none transition-all"
              >
                <option value="Basic" className="bg-[#090D16] text-white">Basic (₹1,500/mo)</option>
                <option value="Silver" className="bg-[#090D16] text-white">Silver (₹2,000/mo)</option>
                <option value="Gold" className="bg-[#090D16] text-white">Gold (₹2,500/mo)</option>
                <option value="Platinum" className="bg-[#090D16] text-white">Platinum (₹3,000/mo)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-brand-neon text-dark-bg hover:shadow-neon-glow transition-all duration-200 flex items-center justify-center gap-2 mt-4"
          >
            {isSubmitting ? (
              <div className="w-4 h-4 border-2 border-dark-bg border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <span>Register & Start Workout</span>
            )}
          </button>
        </form>

        <p className="text-[11px] text-center text-slate-400 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-neon font-bold hover:underline">
            Secure Sign In
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Signup;
