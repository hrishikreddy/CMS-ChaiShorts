import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Lock,
    Mail,
    KeyRound,
    Eye,
    EyeOff,
    ArrowRight,
    Shield,
    Zap,
    CheckCircle2,
    Sparkles,
    Loader2
} from 'lucide-react';
import { api } from '../services/api';
import toast from 'react-hot-toast';

export default function Login({ auth }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data = await api.post('/api/cms/login', { email, password });

            if (data.token) {
                auth.login(data.token, data.role, data.email);
                navigate('/programs');
            }
        } catch (err) {
            console.error(err);
            toast.error(err.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex items-center justify-center p-4">
            <div className="w-full max-w-4xl">
                {/* Outer frame */}
                <div className="rounded-3xl border border-slate-200 bg-white shadow-[0_20px_80px_rgba(0,0,0,0.08)] overflow-hidden">
                    {/* Top thin bar */}
                    <div className="h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />

                    <div className="grid grid-cols-1 md:grid-cols-2">
                        {/* LEFT: Branding / Info */}
                        <div className="relative p-8 md:p-10 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 text-white">
                            {/* Decorative blur */}
                            <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-blue-500/30 blur-[90px]" />
                            <div className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-purple-500/30 blur-[90px]" />

                            {/* Brand row */}
                            <div className="relative flex items-center gap-3">
                                <div className="h-12 w-12 rounded-2xl bg-white/10 border border-white/15 grid place-items-center">
                                    <Lock size={22} className="text-white" />
                                </div>
                                <div>
                                    <p className="font-extrabold tracking-tight text-lg">CMS Portal</p>
                                    <p className="text-white/65 text-sm">Admin Authentication</p>
                                </div>
                            </div>

                            {/* Big text */}
                            <div className="relative mt-10">
                                <h1 className="text-3xl font-black leading-tight tracking-tight">
                                    Sign in to manage
                                    <br /> your content.
                                </h1>
                                <p className="mt-4 text-white/70 text-sm leading-relaxed">
                                    Access lessons, thumbnails, subtitles and publishing tools in one place.
                                </p>
                            </div>

                            {/* Info boxes */}
                            <div className="relative mt-8 grid grid-cols-2 gap-3">
                                <div className="rounded-2xl bg-white/10 border border-white/10 p-4">
                                    <p className="text-sm font-bold">Secure</p>
                                    <p className="text-xs text-white/60 mt-1">Role-based access</p>
                                </div>
                                <div className="rounded-2xl bg-white/10 border border-white/10 p-4">
                                    <p className="text-sm font-bold">Fast</p>
                                    <p className="text-xs text-white/60 mt-1">Publish instantly</p>
                                </div>
                            </div>
                        </div>

                        {/* RIGHT: Login Form */}
                        <div className="p-8 md:p-10">
                            {/* Header now aligned LEFT (not centered) */}
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                                        Welcome back
                                    </h2>
                                    <p className="text-sm text-slate-500 mt-1">
                                        Please enter your credentials to continue
                                    </p>
                                </div>

                                {/* mini icon on the top-right */}
                                <div className="h-10 w-10 rounded-2xl bg-blue-50 border border-blue-100 grid place-items-center text-blue-700">
                                    <Lock size={18} />
                                </div>
                            </div>

                            <form onSubmit={handleLogin} className="mt-8 space-y-5">
                                {/* Inputs placement changed: stacked with stronger labels */}
                                <div className="space-y-2">
                                    <label className="text-xs font-extrabold uppercase tracking-widest text-slate-600">
                                        Email address
                                    </label>
                                    <input
                                        type="text"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="username"
                                        className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50
                                        focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none transition"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-extrabold uppercase tracking-widest text-slate-600">
                                        Password
                                    </label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="password"
                                        className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50
                                        focus:bg-white focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 outline-none transition"
                                        required
                                    />
                                </div>

                                {/* Button moved lower + more premium */}
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full mt-2 py-3.5 rounded-2xl font-extrabold text-white
                                    bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600
                                    hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700
                                    transition shadow-lg shadow-indigo-200
                                    disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {loading && (
                                        <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                                    )}
                                    {loading ? 'Signing in...' : 'Sign In'}
                                </button>
                            </form>

                            {/* Credentials strip moved to bottom and styled differently */}
                            <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                <p className="text-xs text-slate-500 font-medium">
                                    Demo Login
                                </p>
                                <p className="text-xs text-slate-700">
                                    <span className="font-mono font-semibold">admin@example.com</span>
                                    <span className="text-slate-400"> / </span>
                                    <span className="font-mono font-semibold">password123</span>
                                </p>
                            </div>

                            <p className="mt-4 text-[11px] text-slate-400">
                                Use secure credentials in production environments.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Optional footer */}
                <p className="text-center text-xs text-slate-400 mt-6">
                    © {new Date().getFullYear()} CMS Portal
                </p>
            </div>
        </div>
    );
}
