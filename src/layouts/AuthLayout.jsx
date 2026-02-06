import React from 'react';
import { BookOpen, ShieldCheck } from 'lucide-react';

export default function AuthLayout({ children }) {
    return (
        <div className="min-h-screen bg-slate-50 relative flex flex-col items-center justify-center p-4 overflow-hidden">
            {/* Background Decor */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-600 to-slate-50 opacity-10"></div>
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
            </div>

            <div className="relative z-10 w-full max-w-md">
                <div className="mb-8 text-center">
                    <div className="inline-flex items-center justify-center p-3 bg-white rounded-xl shadow-sm mb-4 ring-1 ring-slate-200">
                        <BookOpen className="h-8 w-8 text-blue-600" />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">ShikshaSetu</h1>
                    <p className="text-slate-500 mt-2 text-lg">Digital Learning Continuity Platform</p>
                    <div className="flex items-center justify-center gap-2 mt-2">
                        <span className="inline-flex items-center px-2 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium">
                            <ShieldCheck className="w-3 h-3 mr-1" />
                            Official Education Portal
                        </span>
                    </div>
                </div>

                {children}

                <footer className="mt-8 text-center space-y-2">
                    <p className="text-sm text-slate-500">&copy; 2024 Education Department. All rights reserved.</p>
                    <div className="flex items-center justify-center gap-4 text-xs text-slate-400">
                        <span>Privacy Focused</span>
                        <span>•</span>
                        <span>No Surveillance</span>
                        <span>•</span>
                        <span>Teaching First</span>
                    </div>
                </footer>
            </div>
        </div>
    );
}
