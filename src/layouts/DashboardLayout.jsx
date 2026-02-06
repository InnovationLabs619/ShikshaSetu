import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Button } from '../components/ui/Button';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { cn } from '../lib/utils';
import { Outlet } from 'react-router-dom';

export default function DashboardLayout({ role }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Mobile Sidebar Overlay */}
            <div
                className={cn(
                    "fixed inset-0 bg-slate-900/50 z-40 lg:hidden transition-opacity",
                    sidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
                onClick={() => setSidebarOpen(false)}
            />

            {/* Sidebar */}
            <div className={cn(
                "fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r transform transition-transform duration-200 lg:transform-none",
                sidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <Sidebar role={role} onClose={() => setSidebarOpen(false)} />
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                <Header onMenuClick={() => setSidebarOpen(true)} role={role} />
                <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
