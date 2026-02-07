import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Video, Clock, CheckCircle, Plus, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

export default function TeacherDashboard() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [sessions, setSessions] = useState([]);
    const [upcomingSessions, setUpcomingSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState([
        { label: 'Total Sessions', value: '0', icon: Video, color: 'text-blue-500' },
        { label: 'Hours Taught', value: '0', icon: Clock, color: 'text-green-500' },
        { label: 'Sessions This Week', value: '0', icon: CheckCircle, color: 'text-purple-500' },
    ]);

    useEffect(() => {
        if (!user) return;

        fetchSessions();

        // Real-time subscription
        const channel = supabase
            .channel('dashboard-sessions')
            .on(
                'postgres_changes',
                {
                    event: '*', // Listen to all events
                    schema: 'public',
                    table: 'sessions',
                    filter: `teacher_id=eq.${user.id}`
                },
                (payload) => {
                    console.log('Real-time change received:', payload);
                    fetchSessions();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [user]);

    const fetchSessions = async () => {
        try {
            const { data, error } = await supabase
                .from('sessions')
                .select('*')
                .eq('teacher_id', user.id)
                .order('scheduled_at', { ascending: true }); // Order by schedule time

            if (error) throw error;

            if (data) {
                const now = new Date();
                // Split into upcoming (future) and past/current
                // We use scheduled_at if available, else created_at
                const upcoming = data.filter(s => {
                    const sessionTime = new Date(s.scheduled_at || s.created_at);
                    return sessionTime > now;
                });

                const past = data.filter(s => {
                    const sessionTime = new Date(s.scheduled_at || s.created_at);
                    return sessionTime <= now;
                }).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)); // Recent first for past list

                setUpcomingSessions(upcoming);
                setSessions(past);
                calculateStats(past); // Stats usually for completed/past sessions
            }
        } catch (error) {
            console.error('Error fetching sessions:', error);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (data) => {
        const total = data.length;

        const totalSeconds = data.reduce((acc, curr) => acc + (curr.duration_seconds || 2700), 0);
        const hours = (totalSeconds / 3600).toFixed(1);

        const now = new Date();
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
        const thisWeek = data.filter(s => new Date(s.created_at) >= startOfWeek).length;

        setStats([
            { label: 'Total Sessions', value: total.toString(), icon: Video, color: 'text-blue-500' },
            { label: 'Hours Taught', value: hours.toString(), icon: Clock, color: 'text-green-500' },
            { label: 'Sessions This Week', value: thisWeek.toString(), icon: CheckCircle, color: 'text-purple-500' },
        ]);
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-US', {
            month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        }).format(date);
    };

    const formatUpcomingDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const isToday = date.toDateString() === now.toDateString();
        const isTomorrow = date.toDateString() === tomorrow.toDateString();

        const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

        if (isToday) return `Today, ${timeStr}`;
        if (isTomorrow) return `Tomorrow, ${timeStr}`;

        return new Intl.DateTimeFormat('en-US', {
            month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        }).format(date);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Teacher Dashboard</h1>
                    <p className="text-slate-500">Welcome back, {user?.user_metadata?.full_name || 'Teacher'}. Ready to teach?</p>
                </div>
                <Button onClick={() => navigate('/teacher/sessions/create')}>
                    <Plus className="mr-2 h-4 w-4" /> Start New Session
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <Card key={index}>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium text-slate-600">
                                    {stat.label}
                                </CardTitle>
                                <Icon className={`h-4 w-4 ${stat.color}`} />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stat.value}</div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Recent Sessions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {loading ? (
                                <p className="text-sm text-slate-500">Loading sessions...</p>
                            ) : sessions.length === 0 ? (
                                <p className="text-sm text-slate-500">No recent sessions.</p>
                            ) : (
                                sessions.slice(0, 5).map((session) => (
                                    <div key={session.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 rounded bg-slate-100 flex items-center justify-center">
                                                <Video className="h-5 w-5 text-slate-500" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm">{session.class_grade} - {session.subject}</p>
                                                <p className="text-xs text-slate-500">
                                                    {formatDate(session.created_at)} • {session.topics_covered}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-green-100 text-green-800">
                                            {session.video_url ? 'Uploaded' : 'Recorded'}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button variant="ghost" className="w-full text-sm" onClick={() => navigate('/teacher/sessions')}>
                            View All History
                        </Button>
                    </CardFooter>
                </Card>

                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Upcoming Schedule</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {loading ? (
                                <p className="text-sm text-slate-500">Loading schedule...</p>
                            ) : upcomingSessions.length === 0 ? (
                                <p className="text-sm text-slate-500">No upcoming sessions scheduled.</p>
                            ) : (
                                upcomingSessions.map((session) => (
                                    <div key={session.id} className="p-4 border rounded-lg bg-slate-50">
                                        <div className="flex justify-between items-start mb-1">
                                            <p className="font-semibold text-sm">{session.class_grade} - {session.subject}</p>
                                            <Calendar className="h-4 w-4 text-slate-400" />
                                        </div>
                                        <p className="text-xs text-slate-500">
                                            {formatUpcomingDate(session.scheduled_at || session.created_at)}
                                        </p>
                                        {session.topics_covered && (
                                            <p className="text-xs text-slate-400 mt-1 truncate">
                                                Topic: {session.topics_covered}
                                            </p>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
