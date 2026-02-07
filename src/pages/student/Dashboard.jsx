import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Play, Clock, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

export default function StudentDashboard() {
    const navigate = useNavigate();
    const [lessons, setLessons] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSessions();
    }, []);

    const fetchSessions = async () => {
        try {
            setLoading(true);
            // Fetch sessions sorted by most recent
            const { data: sessions, error } = await supabase
                .from('sessions')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;

            if (sessions) {
                // Fetch profiles for teacher names
                // Get unique teacher IDs
                const teacherIds = [...new Set(sessions.map(s => s.teacher_id))];

                let teacherMap = {};
                if (teacherIds.length > 0) {
                    const { data: teachers } = await supabase
                        .from('profiles')
                        .select('id, full_name')
                        .in('id', teacherIds);

                    if (teachers) {
                        teachers.forEach(t => { teacherMap[t.id] = t.full_name; });
                    }
                }

                // Transform data for UI
                const formattedLessons = sessions.map(session => ({
                    id: session.id,
                    subject: session.subject || 'General',
                    title: session.topics_covered || 'Untitled Session',
                    duration: session.duration_seconds ? `${Math.round(session.duration_seconds / 60)}m` : 'N/A',
                    teacher: teacherMap[session.teacher_id] || 'Unknown Teacher',
                    date: new Date(session.created_at).toLocaleDateString(),
                    video_url: session.video_url
                }));
                setLessons(formattedLessons);
            }
        } catch (err) {
            console.error("Error fetching sessions:", err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-slate-500">Loading your lessons...</div>;
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Learning</h1>
                <p className="text-slate-500">Pick up where you left off.</p>
            </div>

            {lessons.length === 0 ? (
                <div className="text-center p-12 border-2 border-dashed rounded-lg">
                    <BookOpen className="mx-auto h-12 w-12 text-slate-300" />
                    <h3 className="mt-2 text-sm font-semibold text-slate-900">No lessons available</h3>
                    <p className="mt-1 text-sm text-slate-500">Get started by asking your teacher to upload a session.</p>
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {lessons.map((lesson) => (
                        <Card key={lesson.id} className="overflow-hidden hover:shadow-md transition-shadow">
                            <div className="h-40 bg-slate-200 flex items-center justify-center relative group cursor-pointer" onClick={() => navigate(`/student/watch/${lesson.id}`)}>
                                {lesson.video_url ? (
                                    <video src={lesson.video_url} className="w-full h-full object-cover" />
                                ) : (
                                    <BookOpen className="h-12 w-12 text-slate-400" />
                                )}
                                <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <div className="bg-white/90 rounded-full p-3 shadow-lg">
                                        <Play className="h-6 w-6 text-primary fill-primary" />
                                    </div>
                                </div>
                                {lesson.duration !== 'N/A' && (
                                    <span className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                                        {lesson.duration}
                                    </span>
                                )}
                            </div>
                            <CardContent className="p-4">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded">
                                        {lesson.subject}
                                    </span>
                                    <span className="text-xs text-slate-500">{lesson.date}</span>
                                </div>
                                <h3 className="font-semibold text-slate-900 mb-1 line-clamp-1">{lesson.title}</h3>
                                <p className="text-sm text-slate-500 mb-3">By {lesson.teacher}</p>
                                <Button size="sm" className="w-full" onClick={() => navigate(`/student/watch/${lesson.id}`)}>
                                    <Play className="mr-2 h-3.5 w-3.5" /> Watch Lesson
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
