"use client";

import { useState } from "react";
import { useUser } from "@/lib/UserContext";
import AuthGuard from "@/components/AuthGuard";
import Navbar from "@/components/Navbar";
import { useRouter } from "next/navigation";

export default function AdminPage() {
    const { user } = useUser();
    const router = useRouter();
    const [formData, setFormData] = useState({
        title: "",
        category: "web",
        difficulty: "easy",
        points: 100,
        description: "",
        flag: "",
        fileUrl: "",
        hints: []
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch("http://localhost:3001/api/challenges", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...formData, author: user?.username })
            });

            if (res.ok) {
                alert("Challenge created!");
                setFormData({
                    title: "",
                    category: "web",
                    difficulty: "easy",
                    points: 100,
                    description: "",
                    flag: "",
                    fileUrl: "",
                    hints: []
                });
            } else {
                alert("Failed to create challenge");
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (user && user.role !== 'admin') {
        return (
            <AuthGuard>
                <Navbar />
                <div className="min-h-screen bg-slate-950 flex items-center justify-center text-red-500 text-2xl font-bold">
                    Access Denied
                </div>
            </AuthGuard>
        )
    }

    return (
        <AuthGuard>
            <Navbar />
            <div className="min-h-screen bg-slate-950 text-white p-8">
                <div className="max-w-2xl mx-auto">
                    <h1 className="text-3xl font-bold mb-8">Create New Challenge</h1>

                    <form onSubmit={handleSubmit} className="bg-slate-900 p-8 rounded-xl border border-slate-800 space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-2">Title</label>
                            <input
                                type="text"
                                required
                                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">Category</label>
                                <select
                                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                                    value={formData.category}
                                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                                >
                                    <option value="web">Web</option>
                                    <option value="crypto">Crypto</option>
                                    <option value="forensics">Forensics</option>
                                    <option value="pwn">Pwn</option>
                                    <option value="reverse">Reverse</option>
                                    <option value="misc">Misc</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">Difficulty</label>
                                <select
                                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                                    value={formData.difficulty}
                                    onChange={e => setFormData({ ...formData, difficulty: e.target.value })}
                                >
                                    <option value="easy">Easy</option>
                                    <option value="medium">Medium</option>
                                    <option value="hard">Hard</option>
                                    <option value="insane">Insane</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">Points</label>
                                <input
                                    type="number"
                                    required
                                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                                    value={formData.points}
                                    onChange={e => setFormData({ ...formData, points: parseInt(e.target.value) })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">File URL (Optional)</label>
                                <input
                                    type="text"
                                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                                    value={formData.fileUrl}
                                    onChange={e => setFormData({ ...formData, fileUrl: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-2">Description (Markdown supported)</label>
                            <textarea
                                required
                                rows={5}
                                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-cyan-400 mb-2">Flag</label>
                            <input
                                type="text"
                                required
                                placeholder="CTF{...}"
                                className="w-full bg-slate-950 border border-cyan-900 rounded p-2 text-white font-mono"
                                value={formData.flag}
                                onChange={e => setFormData({ ...formData, flag: e.target.value })}
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded transition-colors"
                        >
                            Create Challenge
                        </button>
                    </form>
                </div>
            </div>
        </AuthGuard>
    );
}
