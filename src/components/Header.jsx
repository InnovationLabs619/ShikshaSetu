import { Menu, LogOut, User, Settings, UserCircle } from 'lucide-react';
import { Button } from './ui/Button';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';

export default function Header({ onMenuClick, role }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleProfileClick = () => {
        if (role === 'teacher') navigate('/teacher/profile');
        // Add other roles navigation if needed
        setIsDropdownOpen(false);
    };

    return (
        <header className="h-16 bg-white border-b px-4 lg:px-8 flex items-center justify-between relative z-50">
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

            <div className="flex items-center gap-4" ref={dropdownRef}>
                <div
                    className="flex items-center gap-2 cursor-pointer p-1 rounded-full hover:bg-slate-50 transition-colors"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                    <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
                        {user?.profile_image ? (
                            <img src={user.profile_image} alt="Profile" className="h-full w-full object-cover" />
                        ) : (
                            <User className="h-4 w-4 text-slate-600" />
                        )}
                    </div>
                    <span className="text-sm font-medium text-slate-700 hidden md:block">
                        {user?.user_metadata?.full_name || 'User'}
                    </span>
                </div>

                {isDropdownOpen && (
                    <div className="absolute top-16 right-4 w-48 bg-white border border-slate-200 rounded-lg shadow-lg py-1 flex flex-col z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                        <button
                            className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                            onClick={handleProfileClick}
                        >
                            <UserCircle className="h-4 w-4" />
                            Profile Section
                        </button>
                        <button
                            className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                            onClick={handleProfileClick}
                        >
                            <Settings className="h-4 w-4" />
                            Edit Profile
                        </button>
                        <div className="h-px bg-slate-100 my-1"></div>
                        <button
                            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                            onClick={handleLogout}
                        >
                            <LogOut className="h-4 w-4" />
                            Log Out
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
}
