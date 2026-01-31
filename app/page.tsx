"use client";

import { useState } from "react";

export default function Home() {
    const [text, setText] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<{
        claim: string;
        verdict: 'REAL' | 'FAKE' | 'MISLEADING';
        correctInformation: string | null;
        evidenceSummary: string;
        confidenceScore: number
    } | null>(null);
    const [error, setError] = useState("");

    const handleAnalyze = async () => {
        if (!text.trim()) return;
        setLoading(true);
        setError("");
        setResult(null);

        try {
            const res = await fetch("/api/detect", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Something went wrong");
            setResult(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="flex min-h-screen flex-col items-center p-4 md:p-24 bg-zinc-50 dark:bg-zinc-950 font-sans">
            <div className="w-full max-w-4xl">
                <header className="mb-12 text-center">
                    <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-5xl mb-4">
                        FactCheck<span className="text-blue-600">.AI</span>
                    </h1>
                    <p className="text-lg text-zinc-600 dark:text-zinc-400">
                        Professional AI-powered verification for the information age.
                    </p>
                </header>

                <div className="bg-white dark:bg-zinc-900 shadow-xl rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
                    <div className="p-8">
                        <label htmlFor="news-input" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                            Enter the claim or news article to verify
                        </label>
                        <textarea
                            id="news-input"
                            className="w-full h-32 p-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none text-zinc-900 dark:text-zinc-100 placeholder-zinc-400"
                            placeholder="e.g., 'Humans have landed on Mars' or paste a full article..."
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                        />
                        <div className="mt-6 flex justify-end">
                            <button
                                onClick={handleAnalyze}
                                disabled={loading || !text.trim()}
                                className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transform transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Verifying...
                                    </>
                                ) : (
                                    "Verify Claim"
                                )}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="px-8 pb-8">
                            <div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-200">
                                {error}
                            </div>
                        </div>
                    )}

                    {result && (
                        <div className="bg-zinc-50 dark:bg-zinc-800/50 border-t border-zinc-200 dark:border-zinc-800 p-8 animate-in fade-in slide-in-from-bottom-2">
                            <div className="flex flex-col md:flex-row gap-8">
                                {/* Verdict Column */}
                                <div className="md:w-1/3 flex flex-col items-center justify-center p-6 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-sm text-center">
                                    <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4">Verdict</h3>

                                    <div className={`mb-4 inline-flex items-center justify-center w-24 h-24 rounded-full border-4 ${result.verdict === 'REAL' ? 'border-green-500 text-green-600 bg-green-50 dark:bg-green-900/20' :
                                            result.verdict === 'FAKE' ? 'border-red-500 text-red-600 bg-red-50 dark:bg-red-900/20' :
                                                'border-yellow-500 text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20'
                                        }`}>
                                        {result.verdict === 'REAL' ? (
                                            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                        ) : result.verdict === 'FAKE' ? (
                                            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                        ) : (
                                            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                                        )}
                                    </div>

                                    <div className={`text-2xl font-black tracking-tight ${result.verdict === 'REAL' ? 'text-green-600 dark:text-green-500' :
                                            result.verdict === 'FAKE' ? 'text-red-600 dark:text-red-500' :
                                                'text-yellow-600 dark:text-yellow-500'
                                        }`}>
                                        {result.verdict}
                                    </div>

                                    <div className="mt-4 w-full">
                                        <div className="flex justify-between text-xs text-zinc-500 mb-1">
                                            <span>Confidence</span>
                                            <span>{result.confidenceScore}%</span>
                                        </div>
                                        <div className="w-full bg-zinc-200 dark:bg-zinc-700 rounded-full h-1.5">
                                            <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${result.confidenceScore}%` }}></div>
                                        </div>
                                    </div>
                                </div>

                                {/* Details Column */}
                                <div className="md:w-2/3 space-y-6">
                                    <div>
                                        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 border-l-4 border-blue-500 pl-3 mb-2">Claim Identified</h3>
                                        <p className="text-zinc-700 dark:text-zinc-300 italic">"{result.claim}"</p>
                                    </div>

                                    {(result.verdict === 'FAKE' || result.verdict === 'MISLEADING') && result.correctInformation && (
                                        <div className="bg-red-50 dark:bg-red-900/10 p-4 rounded-lg border border-red-100 dark:border-red-900/30">
                                            <h3 className="text-sm font-bold text-red-800 dark:text-red-300 mb-1 flex items-center gap-2">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                                Correct Information
                                            </h3>
                                            <p className="text-red-700 dark:text-red-200 text-sm leading-relaxed">
                                                {result.correctInformation}
                                            </p>
                                        </div>
                                    )}

                                    <div>
                                        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 border-l-4 border-zinc-400 pl-3 mb-2">Evidence Summary</h3>
                                        <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
                                            {result.evidenceSummary}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
