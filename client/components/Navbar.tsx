"use client";

import Link from 'next/link';
import { useUser } from '@/lib/UserContext';
import { LogOut, Trophy, Flag, Shield } from 'lucide-react';

export default function Navbar() {
    const { user, logout } = useUser();

    return (
        <nav className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center gap-8">
                        <Link href="/challenges" className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-white">
                                CTF
                            </div>
                            <span className="font-bold text-white hidden sm:block">Platform</span>
                        </Link>

                        <div className="hidden md:flex items-center gap-6">
                            <Link href="/challenges" className="text-slate-300 hover:text-cyan-400 flex items-center gap-2 transition-colors">
                                <Flag className="w-4 h-4" /> Challenges
                            </Link>
                            <Link href="/scoreboard" className="text-slate-300 hover:text-cyan-400 flex items-center gap-2 transition-colors">
                                <Trophy className="w-4 h-4" /> Scoreboard
                            </Link>
                            {user?.role === 'admin' && (
                                <Link href="/admin" className="text-red-400 hover:text-red-300 flex items-center gap-2 transition-colors">
                                    <Shield className="w-4 h-4" /> Admin
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                            <div className="text-sm font-bold text-white">{user?.username}</div>
                            <div className="text-xs text-cyan-400">{user?.score} pts</div>
                        </div>
                        <button
                            onClick={logout}
                            className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                            title="Logout"
                        >
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
}
