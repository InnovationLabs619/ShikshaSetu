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
    const { login, signup, user } = useAuth();
    const [selectedRole, setSelectedRole] = useState('teacher');
    const [loading, setLoading] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        fullName: '' // Only for signup
    });
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) {
            const role = user.user_metadata?.role || 'teacher';
            navigate(`/${role}/dashboard`, { replace: true });
        }
    }, [user, navigate]);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const { email, password, fullName } = formData;

        let result;
        if (isSignUp) {
            result = await signup(email, password, fullName, selectedRole);
            if (!result.error) {
                // Auto login or show success message?
                // Supabase usually logs in after signup unless email confirmation is on.
                // But let's check result data.
                if (result.data?.user) {
                    navigate(`/${selectedRole}/dashboard`);
                } else {
                    setError("Check your email for confirmation link.");
                }
            }
        } else {
            result = await login(selectedRole, email, password);
        }

        if (result.error) {
            setError(result.error.message);
        }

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
                    <CardTitle className="text-center text-xl font-semibold">
                        {isSignUp ? 'Create Account' : 'Welcome Back'}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {/* Role Selection only visible if needed, or keep it for both */}
                    <div className="grid grid-cols-3 gap-3 mb-8">
                        {roles.map((role) => {
                            const Icon = role.icon;
                            const isSelected = selectedRole === role.id;
                            return (
                                <button
                                    key={role.id}
                                    type="button"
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
                                </button>
                            );
                        })}
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {isSignUp && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-900">Full Name</label>
                                <Input
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleInputChange}
                                    className="h-11 bg-slate-50 border-slate-200 focus:bg-white transition-colors"
                                    placeholder="e.g. Amit Kumar"
                                    required={isSignUp}
                                />
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-900">Email Address</label>
                            <Input
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                className="h-11 bg-slate-50 border-slate-200 focus:bg-white transition-colors"
                                placeholder="name@example.com"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-900">Password</label>
                            <Input
                                name="password"
                                type="password"
                                value={formData.password}
                                onChange={handleInputChange}
                                className="h-11 bg-slate-50 border-slate-200 focus:bg-white transition-colors"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                        <Button className="w-full h-11 text-base shadow-md bg-blue-600 hover:bg-blue-700 transition-all active:scale-[0.98]" type="submit" disabled={loading}>
                            {loading ? 'Processing...' : (isSignUp ? 'Create Account' : 'Login')}
                        </Button>
                    </form>

                    <div className="mt-4 text-center">
                        <button
                            type="button"
                            onClick={() => setIsSignUp(!isSignUp)}
                            className="text-sm text-blue-600 hover:underline"
                        >
                            {isSignUp ? 'Already have an account? Login' : "Don't have an account? Sign Up"}
                        </button>
                    </div>

                </CardContent>
                <CardFooter className="justify-center pt-2 pb-6">
                    <p className="text-xs text-slate-400 text-center px-8 leading-relaxed">
                        Access to this system is restricted to authorized education personnel.
                    </p>
                </CardFooter>
            </Card>
        </AuthLayout>
    );
}
