import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Video, Upload, BookOpen, Users, BarChart, Settings, X, FileText } from 'lucide-react';
import { cn } from '../lib/utils';
import { Button } from './ui/Button';

export default function Sidebar({ role, onClose }) {
    const location = useLocation();

    const links = {
        teacher: [
            { href: '/teacher/dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { href: '/teacher/sessions/create', label: 'New Session', icon: Upload },
            { href: '/teacher/sessions', label: 'My Sessions', icon: Video },
            { href: '/teacher/profile', label: 'My Profile', icon: Users },
        ],
        student: [
            { href: '/student/dashboard', label: 'My Lessons', icon: BookOpen },
        ],
        admin: [
            { href: '/admin/dashboard', label: 'Overview', icon: BarChart },
            { href: '/admin/reports', label: 'Reports', icon: FileText },
        ]
    };

    const currentLinks = links[role] || [];

    return (
        <div className="h-full flex flex-col">
            <div className="h-16 flex items-center px-6 border-b">
                <BookOpen className="h-6 w-6 text-primary mr-2" />
                <span className="font-bold text-lg">ShikshaSetu</span>
                <Button variant="ghost" size="icon" className="ml-auto lg:hidden" onClick={onClose}>
                    <X className="h-5 w-5" />
                </Button>
            </div>

            <nav className="flex-1 p-4 space-y-1">
                {currentLinks.map((link) => {
                    const Icon = link.icon;
                    const isActive = location.pathname === link.href;
                    return (
                        <Link
                            key={link.href}
                            to={link.href}
                            onClick={onClose}
                            className={cn(
                                "flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors",
                                isActive
                                    ? "bg-primary/10 text-primary"
                                    : "text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                            )}
                        >
                            <Icon className="mr-3 h-5 w-5" />
                            {link.label}
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t">
                <div className="px-4 py-2">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        {role === 'teacher' ? 'My Activity' : role === 'student' ? 'Learning Mode' : 'Admin Mode'}
                    </p>
                </div>
            </div>
        </div>
    );
}
