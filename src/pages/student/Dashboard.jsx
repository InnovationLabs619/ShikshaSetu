import React from 'react';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Play, Clock, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function StudentDashboard() {
    const navigate = useNavigate();

    // Mock Lessons
    const lessons = [
        { id: 1, subject: 'Mathematics', title: 'Trigonometry Introduction', duration: '45m', teacher: 'Amit Kumar', date: 'Today' },
        { id: 2, subject: 'Science', title: 'Force and Newton Laws', duration: '40m', teacher: 'Priya Singh', date: 'Yesterday' },
        { id: 3, subject: 'English', title: 'The Road Not Taken', duration: '35m', teacher: 'Ravi Verma', date: '2 days ago' },
        { id: 4, subject: 'Social Studies', title: 'Indian Constitution', duration: '50m', teacher: 'Anjali Das', date: '3 days ago' },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Learning</h1>
                <p className="text-slate-500">Pick up where you left off.</p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {lessons.map((lesson) => (
                    <Card key={lesson.id} className="overflow-hidden hover:shadow-md transition-shadow">
                        <div className="h-40 bg-slate-200 flex items-center justify-center relative group cursor-pointer" onClick={() => navigate(`/student/watch/${lesson.id}`)}>
                            <BookOpen className="h-12 w-12 text-slate-400" />
                            <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <div className="bg-white/90 rounded-full p-3 shadow-lg">
                                    <Play className="h-6 w-6 text-primary fill-primary" />
                                </div>
                            </div>
                            <span className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                                {lesson.duration}
                            </span>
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
        </div>
    );
}
