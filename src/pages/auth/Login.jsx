import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/Card';
import { User, Shield, GraduationCap, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
    const navigate = useNavigate();
    const { login, user } = useAuth();
    const [selectedRole, setSelectedRole] = useState('teacher');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            navigate(`/${user.role}/dashboard`, { replace: true });
        }
    }, [user, navigate]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        await login(selectedRole);
        setLoading(false);
    };

    const roles = [
        { id: 'teacher', label: 'Teacher', icon: User, desc: 'Record sessions' },
        { id: 'student', label: 'Student', icon: GraduationCap, desc: 'View lessons' },
        { id: 'admin', label: 'Official', icon: Shield, desc: 'View reports' },
    ];

    return (
        <AuthLayout>
            <Card className="border-0 shadow-lg ring-1 ring-slate-200">
                <CardHeader className="pb-4">
                    <CardTitle className="text-center text-xl font-semibold">Select Your Role</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-3 gap-3 mb-8">
                        {roles.map((role) => {
                            const Icon = role.icon;
                            const isSelected = selectedRole === role.id;
                            return (
                                <button
                                    key={role.id}
                                    onClick={() => setSelectedRole(role.id)}
                                    className={`relative flex flex-col items-center justify-center p-4 rounded-xl border transition-all duration-200 group ${isSelected
                                            ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-sm'
                                            : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'
                                        }`}
                                >
                                    {isSelected && (
                                        <div className="absolute top-2 right-2 text-blue-500">
                                            <CheckCircle2 className="h-4 w-4 fill-current" />
                                        </div>
                                    )}
                                    <Icon className={`h-8 w-8 mb-2 ${isSelected ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                                    <span className="font-semibold text-sm">{role.label}</span>
                                    <span className="text-[10px] text-center mt-1 leading-tight opacity-70">
                                        {role.desc}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-900">
                                {selectedRole === 'admin' ? 'Email Address' : 'User ID / Phone Number'}
                            </label>
                            <Input
                                className="h-11 bg-slate-50 border-slate-200 focus:bg-white transition-colors"
                                placeholder={selectedRole === 'admin' ? "admin@education.gov.in" : "e.g. 9876543210"}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-900">Password</label>
                            <Input
                                type="password"
                                className="h-11 bg-slate-50 border-slate-200 focus:bg-white transition-colors"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                        <Button className="w-full h-11 text-base shadow-md bg-blue-600 hover:bg-blue-700 transition-all active:scale-[0.98]" type="submit" disabled={loading}>
                            {loading ? 'Authenticating...' : 'Secure Login'}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="justify-center pt-2 pb-6">
                    <p className="text-xs text-slate-400 text-center px-8 leading-relaxed">
                        Access to this system is restricted to authorized education personnel.
                        All actions are logged for audit purposes.
                    </p>
                </CardFooter>
            </Card>
        </AuthLayout>
    );
}
