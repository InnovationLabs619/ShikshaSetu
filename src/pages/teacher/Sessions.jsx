import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Video, Search, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Sessions() {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');

    // Mock Data
    const sessions = [
        { id: 1, subject: 'Mathematics', class: 'Class 10', topic: 'Trigonometry', date: '2024-03-10', time: '10:30 AM', duration: '45m', status: 'Uploaded' },
        { id: 2, subject: 'Science', class: 'Class 9', topic: 'Force and Motion', date: '2024-03-09', time: '09:00 AM', duration: '40m', status: 'Uploaded' },
        { id: 3, subject: 'English', class: 'Class 10', topic: 'Poetry - The Road Not Taken', date: '2024-03-08', time: '11:15 AM', duration: '35m', status: 'Pending' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Sessions</h1>
                    <p className="text-slate-500">Manage and review your recorded classes.</p>
                </div>
                <Button onClick={() => navigate('/teacher/sessions/create')}>New Session</Button>
            </div>

            <div className="flex items-center gap-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
                    <Input
                        type="search"
                        placeholder="Search topics..."
                        className="pl-9"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Button variant="outline" size="icon">
                    <Filter className="h-4 w-4" />
                </Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 border-b">
                                <tr>
                                    <th className="px-6 py-3 font-medium text-slate-500">Subject / Class</th>
                                    <th className="px-6 py-3 font-medium text-slate-500">Topic</th>
                                    <th className="px-6 py-3 font-medium text-slate-500">Date & Time</th>
                                    <th className="px-6 py-3 font-medium text-slate-500">Status</th>
                                    <th className="px-6 py-3 font-medium text-slate-500 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sessions.map((session) => (
                                    <tr key={session.id} className="border-b last:border-0 hover:bg-slate-50/50">
                                        <td className="px-6 py-4">
                                            <div>
                                                <div className="font-semibold text-slate-900">{session.subject}</div>
                                                <div className="text-xs text-slate-500">{session.class}</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">{session.topic}</td>
                                        <td className="px-6 py-4">
                                            <div>{session.date}</div>
                                            <div className="text-xs text-slate-500">{session.time} • {session.duration}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${session.status === 'Uploaded'
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {session.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Button variant="ghost" size="sm" onClick={() => { }}>View</Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
