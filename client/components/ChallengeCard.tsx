"use client";

import Link from "next/link";
import { CheckCircle, Lock } from "lucide-react";
import { motion } from "framer-motion";

interface ChallengeCardProps {
    id: number;
    title: string;
    category: string;
    difficulty: string;
    points: number;
    solves: number;
    solved?: boolean;
}

export default function ChallengeCard({ id, title, category, difficulty, points, solves, solved }: ChallengeCardProps) {
    const difficultyColors = {
        easy: "border-green-500/30 text-green-400 bg-green-500/5",
        medium: "border-yellow-500/30 text-yellow-400 bg-yellow-500/5",
        hard: "border-orange-500/30 text-orange-400 bg-orange-500/5",
        insane: "border-red-500/30 text-red-400 bg-red-500/5",
    };

    return (
        <Link href={`/challenge/${id}`}>
            <motion.div
                whileHover={{ scale: 1.02, translateY: -5 }}
                className={`relative p-5 rounded-xl border backdrop-blur-sm transition-all cursor-pointer overflow-hidden group ${solved
                        ? "bg-green-950/20 border-green-500/30"
                        : "bg-slate-900/40 border-slate-700 hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/10"
                    }`}
            >
                {/* Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 via-transparent to-purple-500/0 group-hover:from-cyan-500/5 group-hover:to-purple-500/5 transition-all duration-500" />

                <div className="flex justify-between items-start mb-3 relative z-10">
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors flex items-center gap-2">
                        {title}
                    </h3>
                    {solved ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                        <span className="text-cyan-400 font-mono font-bold">{points} pts</span>
                    )}
                </div>

                <div className="flex flex-wrap gap-2 items-center relative z-10">
                    <span className={`text-xs px-2.5 py-1 rounded-md border font-medium uppercase tracking-wider ${difficultyColors[difficulty as keyof typeof difficultyColors]
                        }`}>
                        {difficulty}
                    </span>
                    <span className="text-xs px-2.5 py-1 rounded-md border border-slate-700 bg-slate-800 text-slate-400 font-mono">
                        {category}
                    </span>
                    <span className="text-xs text-slate-500 ml-auto flex items-center gap-1">
                        <Lock className="w-3 h-3" /> {solves}
                    </span>
                </div>
            </motion.div>
        </Link>
    );
}
