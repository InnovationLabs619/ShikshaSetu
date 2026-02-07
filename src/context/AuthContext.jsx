import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check active sessions and sets the user
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
            setLoading(false);
        }).catch((err) => {
            console.error('Error checking session:', err);
            setLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    const updateUser = async (updates) => {
        if (!user) return;

        try {
            // Update auth metadata (optional, but good for sync)
            /* 
            const { error: authError } = await supabase.auth.updateUser({
                data: updates
            });
            if (authError) throw authError; 
            */

            // We primarily rely on the 'profiles' table for app data
            // but keeping local state in sync is good.
            // However, for this Context, let's just update local state optimistically
            // or refetch. 
            // Simpler: Just update local state to reflect changes immediately.
            const updatedUser = { ...user, ...updates }; // This is hacky for complex objects
            // Better: Trigger a refetch or manual merge.
            // For now, let's just rely on the component to update the DB, 
            // and this function to update the specific request if needed.
            // Actually, standard pattern: Update DB -> DB trigger updates Auth? No.
            // Let's just setState.
            setUser(prev => ({ ...prev, ...updates }));
        } catch (err) {
            console.error("Error updating user context:", err);
        }
    };

    const login = async (role, email, password) => {
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;
            return { data, error: null };
        } catch (error) {
            console.error("Login error:", error.message);
            return { data: null, error };
        }
    };

    const signup = async (email, password, fullName, role) => {
        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName,
                        role: role,
                    }
                }
            });
            if (error) throw error;
            return { data, error: null };
        } catch (error) {
            console.error("Signup error:", error.message);
            return { data: null, error };
        }
    };

    const logout = async () => {
        await supabase.auth.signOut();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, loading, updateUser }}>
            {loading ? (
                <div className="flex items-center justify-center min-h-screen bg-slate-50">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            ) : (
                children
            )}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    return useContext(AuthContext);
};
