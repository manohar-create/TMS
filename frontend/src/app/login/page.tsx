'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/app-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Layers, Lock, Mail, Eye, EyeOff, Shield, Zap, Globe } from 'lucide-react';
import { toast } from 'sonner';
import { Toaster } from 'sonner';

const demoUsers = [
  { email: 'alex@company.com', role: 'Super Admin', color: '#ef4444' },
  { email: 'sarah@company.com', role: 'Manager', color: '#8b5cf6' },
  { email: 'michael@company.com', role: 'Team Lead', color: '#3b82f6' },
  { email: 'priya@company.com', role: 'Employee', color: '#10b981' },
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAppStore();
  const [email, setEmail] = useState('alex@company.com');
  const [password, setPassword] = useState('demo123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) { toast.error('Please enter email and password'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    const success = login(email, password);
    if (success) {
      toast.success('Welcome back! Redirecting...');
      setTimeout(() => router.push('/dashboard'), 500);
    } else {
      toast.error('Invalid credentials. Try a demo email above.');
    }
    setLoading(false);
  };

  const handleMicrosoftLogin = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    login('alex@company.com', 'demo123');
    toast.success('Signed in with Microsoft Azure AD');
    setTimeout(() => router.push('/dashboard'), 500);
    setLoading(false);
  };

  return (
    <>
      <Toaster position="top-right" richColors />
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex">
        {/* Left Panel - Branding */}
        <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 text-white relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-20 left-20 w-96 h-96 rounded-full bg-indigo-500 blur-3xl" />
            <div className="absolute bottom-20 right-20 w-80 h-80 rounded-full bg-purple-500 blur-3xl" />
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                <Layers className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-xl font-bold">TaskMaster</p>
                <p className="text-xs text-white/60">Enterprise Edition</p>
              </div>
            </div>
            
            <h1 className="text-4xl font-bold leading-tight mb-4">
              Centralized Task<br />Management for<br />Enterprise Teams
            </h1>
            <p className="text-white/70 text-base leading-relaxed max-w-md">
              Connect projects, entities, teams, and tasks in one unified platform. 
              Auto-generate tasks from emails, Teams messages, and project templates.
            </p>
          </div>

          <div className="relative z-10 space-y-4">
            {[
              { icon: Shield, title: 'Role-Based Access Control', desc: 'Super Admin, Manager, Team Lead, Employee' },
              { icon: Zap, title: 'AI-Powered Task Creation', desc: 'From Outlook emails and Teams messages' },
              { icon: Globe, title: 'Multi-Country Projects', desc: 'Entities across Singapore, India, Australia & more' },
            ].map(feature => (
              <div key={feature.title} className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{feature.title}</p>
                  <p className="text-xs text-white/60">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel - Login Form */}
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-md">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
              {/* Mobile Logo */}
              <div className="flex items-center gap-3 mb-8 lg:hidden">
                <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
                  <Layers className="w-4 h-4 text-white" />
                </div>
                <p className="text-white font-bold text-lg">TaskMaster Enterprise</p>
              </div>

              <h2 className="text-2xl font-bold text-white mb-1">Welcome back</h2>
              <p className="text-white/60 text-sm mb-8">Sign in to your account to continue</p>

              {/* Microsoft SSO Button */}
              <Button
                onClick={handleMicrosoftLogin}
                disabled={loading}
                className="w-full h-11 bg-[#0078d4] hover:bg-[#006cbf] text-white border-0 mb-4 font-semibold gap-3"
              >
                <svg viewBox="0 0 23 23" width="18" height="18" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 1h10v10H1z" fill="#f25022"/>
                  <path d="M12 1h10v10H12z" fill="#7fba00"/>
                  <path d="M1 12h10v10H1z" fill="#00a4ef"/>
                  <path d="M12 12h10v10H12z" fill="#ffb900"/>
                </svg>
                Sign in with Microsoft Azure AD
              </Button>

              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-xs text-white/40">or continue with email</span>
                <div className="flex-1 h-px bg-white/10" />
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="text-xs font-semibold text-white/70">Email Address</Label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                    <Input
                      type="email"
                      placeholder="you@company.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="pl-9 bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-white/40"
                      onKeyDown={e => e.key === 'Enter' && handleLogin()}
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-xs font-semibold text-white/70">Password</Label>
                  <div className="relative mt-1">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="pl-9 pr-9 bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-white/40"
                      onKeyDown={e => e.key === 'Enter' && handleLogin()}
                    />
                    <button
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <Button
                  onClick={handleLogin}
                  disabled={loading}
                  className="w-full h-11 gradient-primary border-0 text-white font-semibold hover:opacity-90"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : 'Sign In'}
                </Button>
              </div>

              {/* Demo Users */}
              <div className="mt-6 pt-6 border-t border-white/10">
                <p className="text-xs text-white/40 text-center mb-3">Demo accounts (password: any)</p>
                <div className="grid grid-cols-2 gap-2">
                  {demoUsers.map(user => (
                    <button
                      key={user.email}
                      onClick={() => setEmail(user.email)}
                      className="flex items-center gap-2 p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-left"
                    >
                      <div className="w-5 h-5 rounded-full flex-shrink-0" style={{ background: user.color }} />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{user.role}</p>
                        <p className="text-[10px] text-white/40 truncate">{user.email}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
