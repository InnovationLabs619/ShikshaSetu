import React from 'react';
import { Menu, LogOut, User } from 'lucide-react';
import { Button } from './ui/Button';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Header({ onMenuClick, role }) {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <header className="h-16 bg-white border-b px-4 lg:px-8 flex items-center justify-between">
            <div className="flex items-center">
                <Button variant="ghost" size="icon" className="lg:hidden mr-2" onClick={onMenuClick}>
                    <Menu className="h-5 w-5" />
                </Button>
                <h2 className="text-lg font-semibold text-slate-800 hidden md:block">
                    {role === 'teacher' && 'Teacher Portal'}
                    {role === 'student' && 'Student Learning'}
                    {role === 'admin' && 'Administration'}
                </h2>
            </div>

            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center">
                        <User className="h-4 w-4 text-slate-600" />
                    </div>
                    <span className="text-sm font-medium text-slate-700 hidden md:block">
                        {role === 'teacher' ? 'Amit Kumar' : role === 'admin' ? 'District Admin' : 'Student'}
                    </span>
                </div>
                <Button variant="ghost" size="sm" className="text-slate-500 hover:text-destructive" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                </Button>
            </div>
        </header>
    );
}
