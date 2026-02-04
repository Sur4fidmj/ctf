"use client";

import Auth from "@/components/Auth";
import { useUser } from "@/lib/UserContext";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
    const { user, loading } = useUser();
    const router = useRouter();

    useEffect(() => {
        if (!loading && user) {
            router.push("/challenges");
        }
    }, [user, loading, router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-cyan-500"></div>
            </div>
        );
    }

    return (
        <main className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Background Elements */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#080c14_1px,transparent_1px),linear-gradient(to_bottom,#080c14_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] z-0" />

            <div className="z-10 w-full max-w-md">
                <div className="text-center mb-12">
                    <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600 mb-4 glitch">
                        CTF PLATFORM
                    </h1>
                    <p className="text-slate-400 text-lg">
                        Zero-Knowledge • End-to-End Encrypted
                    </p>
                </div>

                <Auth />
            </div>
        </main>
    );
}
