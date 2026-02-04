"use client";

import { useEffect, useState } from "react";
import { useUser } from "@/lib/UserContext";
import ChallengeCard from "@/components/ChallengeCard";
import AuthGuard from "@/components/AuthGuard";
import Navbar from "@/components/Navbar";

interface Challenge {
    id: number;
    title: string;
    category: string;
    difficulty: string;
    points: number;
    solves: number;
}

export default function ChallengesPage() {
    const { user } = useUser();
    const [challenges, setChallenges] = useState<Challenge[]>([]);
    const [solvedIds, setSolvedIds] = useState<Set<number>>(new Set());
    const [filter, setFilter] = useState<string>("all");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [challengesRes, solvedRes] = await Promise.all([
                    fetch("http://localhost:3001/api/challenges"),
                    user ? fetch(`http://localhost:3001/api/submissions/user/${user.username}`) : Promise.resolve(null)
                ]);

                const challengesData = await challengesRes.json();
                setChallenges(challengesData);

                if (solvedRes) {
                    const solvedData = await solvedRes.json();
                    const solved = new Set(solvedData.filter((s: any) => s.is_correct).map((s: any) => s.challenge_id));
                    setSolvedIds(solved as any);
                }
            } catch (err) {
                console.error("Failed to fetch challenges:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user]);

    const filteredChallenges = filter === "all"
        ? challenges
        : challenges.filter(c => c.category === filter);

    const categories = ["all", "web", "crypto", "forensics", "pwn", "reverse", "misc"];

    return (
        <AuthGuard>
            <Navbar />
            <div className="min-h-screen bg-slate-950 text-white p-8">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
                        <div>
                            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500 mb-2">
                                Active Challenges
                            </h1>
                            <p className="text-slate-400">Prove your skills. Capture the flags.</p>
                        </div>

                        {/* Category Filter */}
                        <div className="flex gap-2 overflow-x-auto pb-2 max-w-full">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setFilter(cat)}
                                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${filter === cat
                                            ? "bg-cyan-600 text-white shadow-lg shadow-cyan-500/25"
                                            : "bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800"
                                        }`}
                                >
                                    {cat.toUpperCase()}
                                </button>
                            ))}
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredChallenges.map(challenge => (
                                <ChallengeCard
                                    key={challenge.id}
                                    {...challenge}
                                    solved={solvedIds.has(challenge.id)}
                                />
                            ))}
                        </div>
                    )}

                    {!loading && filteredChallenges.length === 0 && (
                        <div className="text-center py-20 text-slate-500">
                            No challenges found in this category.
                        </div>
                    )}
                </div>
            </div>
        </AuthGuard>
    );
}
