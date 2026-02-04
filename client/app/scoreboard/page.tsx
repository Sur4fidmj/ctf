"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import Navbar from "@/components/Navbar";

interface ScoreEntry {
    username: string;
    total_score: number;
    challenges_solved: number;
}

export default function ScoreboardPage() {
    const [scores, setScores] = useState<ScoreEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("http://localhost:3001/api/scoreboard")
            .then(res => res.json())
            .then(data => setScores(data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    return (
        <AuthGuard>
            <Navbar />
            <div className="min-h-screen bg-slate-950 text-white p-8">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600 mb-8 text-center">
                        Global Scoreboard
                    </h1>

                    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-800/50 text-slate-400 text-sm uppercase">
                                    <tr>
                                        <th className="px-6 py-4 font-medium tracking-wider">Rank</th>
                                        <th className="px-6 py-4 font-medium tracking-wider">Player</th>
                                        <th className="px-6 py-4 font-medium tracking-wider text-right">Solves</th>
                                        <th className="px-6 py-4 font-medium tracking-wider text-right">Score</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-12 text-center">
                                                <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-cyan-500"></div>
                                            </td>
                                        </tr>
                                    ) : scores.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                                                No scores yet. Be the first to solve a challenge!
                                            </td>
                                        </tr>
                                    ) : (
                                        scores.map((s, i) => (
                                            <tr
                                                key={s.username}
                                                className={`hover:bg-slate-800/30 transition-colors ${i < 3 ? 'bg-gradient-to-r from-yellow-500/5 to-transparent' : ''
                                                    }`}
                                            >
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                                                </td>
                                                <td className="px-6 py-4 font-mono font-medium text-white flex items-center gap-2">
                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                                                            i === 1 ? 'bg-slate-400/20 text-slate-300' :
                                                                i === 2 ? 'bg-orange-700/20 text-orange-400' :
                                                                    'bg-slate-800 text-slate-500'
                                                        }`}>{s.username.substring(0, 2).toUpperCase()}</div>
                                                    {s.username}
                                                </td>
                                                <td className="px-6 py-4 text-right text-slate-400 font-mono">
                                                    {s.challenges_solved}
                                                </td>
                                                <td className="px-6 py-4 text-right font-bold font-mono text-cyan-400">
                                                    {s.total_score}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthGuard>
    );
}
