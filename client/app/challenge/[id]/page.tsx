"use client";

import { useEffect, useState } from "react";
import { useUser } from "@/lib/UserContext";
import { useRouter } from "next/navigation"; // Correct import for App Router
import AuthGuard from "@/components/AuthGuard";
import Navbar from "@/components/Navbar";
import { ArrowLeft, Flag, Download, AlertTriangle } from "lucide-react";

export default function ChallengePage({ params }: { params: { id: string } }) {
    const { user } = useUser();
    const router = useRouter();
    const [challenge, setChallenge] = useState<any>(null);
    const [flag, setFlag] = useState("");
    const [status, setStatus] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:3001/api/challenges/${params.id}`)
            .then(res => {
                if (!res.ok) throw new Error("Challenge not found");
                return res.json();
            })
            .then(data => setChallenge(data))
            .catch(err => setStatus({ type: 'error', message: err.message }))
            .finally(() => setFetching(false));
    }, [params.id]);

    const handleSubmit = async () => {
        if (!flag.trim()) {
            setStatus({ type: 'info', message: "Please enter a flag" });
            return;
        }

        setLoading(true);
        setStatus({ type: 'info', message: "Validating flag..." });

        try {
            const res = await fetch("http://localhost:3001/api/submissions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    challengeId: params.id,
                    username: user?.username,
                    flag: flag.trim()
                })
            });

            const data = await res.json();

            if (data.correct) {
                setStatus({ type: 'success', message: `🎉 Correct! +${data.points} points` });
                setTimeout(() => router.push("/challenges"), 2000);
            } else {
                setStatus({ type: 'error', message: "❌ Incorrect flag. Try again." });
            }
        } catch (e: any) {
            setStatus({ type: 'error', message: "Error: " + e.message });
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
            </div>
        );
    }

    if (!challenge) {
        return (
            <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
                <AlertTriangle className="w-16 h-16 text-red-500 mb-4" />
                <h1 className="text-2xl font-bold">Challenge not found</h1>
                <button onClick={() => router.back()} className="mt-4 text-cyan-400 hover:underline">Go Back</button>
            </div>
        );
    }

    return (
        <AuthGuard>
            <Navbar />
            <div className="min-h-screen bg-slate-950 text-white p-8">
                <div className="max-w-4xl mx-auto">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-slate-400 hover:text-cyan-400 mb-8 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" /> Back to Challenges
                    </button>

                    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 backdrop-blur-sm shadow-2xl">
                        <div className="flex justify-between items-start mb-6">
                            <h1 className="text-3xl font-bold text-white">{challenge.title}</h1>
                            <span className="px-4 py-2 bg-cyan-900/30 text-cyan-400 rounded-lg text-lg font-mono font-bold border border-cyan-500/30">
                                {challenge.points} PTS
                            </span>
                        </div>

                        <div className="flex gap-3 mb-8">
                            <span className="px-3 py-1 bg-slate-800 rounded-md text-sm text-slate-300 font-mono uppercase">
                                {challenge.category}
                            </span>
                            <span className="px-3 py-1 bg-slate-800 rounded-md text-sm text-slate-300 font-mono uppercase">
                                {challenge.difficulty}
                            </span>
                            <span className="px-3 py-1 bg-slate-800 rounded-md text-sm text-slate-300 font-mono">
                                Author: {challenge.author}
                            </span>
                        </div>

                        <div className="bg-slate-950 p-6 rounded-xl mb-8 border border-slate-800 whitespace-pre-wrap text-slate-300 leading-relaxed font-mono">
                            {challenge.description}
                        </div>

                        {challenge.file_url && (
                            <a
                                href={challenge.file_url}
                                className="flex items-center gap-2 w-fit mb-8 px-4 py-2 bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded-lg hover:bg-blue-600/30 transition-all group"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
                                Download Challenge Files
                            </a>
                        )}

                        <div className="border-t border-slate-800 pt-8">
                            <label className="block text-sm font-medium text-cyan-400 mb-3 flex items-center gap-2">
                                <Flag className="w-4 h-4" /> Submit Flag
                            </label>
                            <div className="flex gap-4">
                                <input
                                    type="text"
                                    className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white font-mono placeholder:text-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                                    placeholder="CTF{...}"
                                    value={flag}
                                    onChange={(e) => setFlag(e.target.value)}
                                    onKeyPress={(e) => e.key === "Enter" && handleSubmit()}
                                />
                                <button
                                    onClick={handleSubmit}
                                    disabled={loading}
                                    className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:shadow-lg hover:shadow-green-500/20 text-white rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                >
                                    {loading ? "..." : "Submit"}
                                </button>
                            </div>

                            {status && (
                                <div className={`mt-4 p-3 rounded-lg border text-sm flex items-center gap-2 ${status.type === 'success' ? 'bg-green-500/10 border-green-500/30 text-green-400' :
                                        status.type === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-400' :
                                            'bg-blue-500/10 border-blue-500/30 text-blue-400'
                                    }`}>
                                    {status.message}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthGuard>
    );
}
