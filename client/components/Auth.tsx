"use client";

import { useState } from 'react';
import { useUser } from '@/lib/UserContext';
import { motion } from 'framer-motion';
import { Lock, User, Key, Shield } from 'lucide-react';

export default function Auth() {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [inviteCode, setInviteCode] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, register } = useUser();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                await login(username, password);
            } else {
                await register(username, password, inviteCode);
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md p-8 rounded-2xl bg-slate-900/50 backdrop-blur-md border border-slate-800 shadow-2xl">
            <div className="flex justify-center mb-8">
                <div className="p-4 bg-cyan-500/10 rounded-full">
                    <Shield className="w-12 h-12 text-cyan-400" />
                </div>
            </div>

            <h2 className="text-3xl font-bold text-center mb-8 text-white">
                {isLogin ? 'Welcome Back' : 'Join the CTF'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Username</label>
                    <div className="relative">
                        <User className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg py-3 pl-10 px-4 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                            placeholder="Enter username"
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Password</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg py-3 pl-10 px-4 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                            placeholder="Enter password"
                            required
                        />
                    </div>
                </div>

                {!isLogin && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                    >
                        <label className="block text-sm font-medium text-slate-400 mb-2">
                            Invite Code <span className="text-xs text-slate-600">(Optional - for Admin)</span>
                        </label>
                        <div className="relative">
                            <Key className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                            <input
                                type="text"
                                value={inviteCode}
                                onChange={(e) => setInviteCode(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-3 pl-10 px-4 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                                placeholder="Admin invite code"
                            />
                        </div>
                    </motion.div>
                )}

                {error && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm text-center">
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-cyan-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? 'Processing...' : (isLogin ? 'Login' : 'Register')}
                </button>
            </form>

            <div className="mt-6 text-center">
                <button
                    onClick={() => setIsLogin(!isLogin)}
                    className="text-slate-400 hover:text-cyan-400 text-sm transition-colors"
                >
                    {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
                </button>
            </div>
        </div>
    );
}
