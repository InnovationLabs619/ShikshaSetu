import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check active sessions and sets the user
        // For prototype without Supabase credentials, we might check localStorage
        const session = supabase.auth.getSession().then(({ data: { session } }) => {
            setLoading(false);
            // For real implementation:
            // setUser(session?.user ?? null);
        }).catch(() => setLoading(false));

        // Mock restore for demo
        const storedUser = localStorage.getItem('shiksha_user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (role, email, password) => {
        // Mock Login Logic for Prototype
        // In real app: await supabase.auth.signInWithPassword(...)

        const mockUser = {
            id: 'mock-id-' + Math.random(),
            email: email || `${role}@shikshasetu.in`,
            role: role,
            user_metadata: {
                full_name: role === 'teacher' ? 'Amit Kumar' : role === 'student' ? 'Student' : 'Admin'
            }
        };

        localStorage.setItem('shiksha_user', JSON.stringify(mockUser));
        setUser(mockUser);
        return { error: null };
    };

    const logout = async () => {
        // await supabase.auth.signOut();
        localStorage.removeItem('shiksha_user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    return useContext(AuthContext);
};
