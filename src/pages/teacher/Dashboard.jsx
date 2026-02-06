import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Video, Clock, CheckCircle, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function TeacherDashboard() {
    const navigate = useNavigate();

    // Mock Stats
    const stats = [
        { label: 'Total Sessions', value: '24', icon: Video, color: 'text-blue-500' },
        { label: 'Hours Taught', value: '18.5', icon: Clock, color: 'text-green-500' },
        { label: 'Sessions This Week', value: '4', icon: CheckCircle, color: 'text-purple-500' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Teacher Dashboard</h1>
                    <p className="text-slate-500">Welcome back, Amit. Ready to teach?</p>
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
                        {/* Mock List */}
                        <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 rounded bg-slate-100 flex items-center justify-center">
                                            <Video className="h-5 w-5 text-slate-500" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-sm">Class 10 - Mathematics</p>
                                            <p className="text-xs text-slate-500">Today, 10:30 AM • 45 mins</p>
                                        </div>
                                    </div>
                                    <div className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-green-100 text-green-800">
                                        Uploaded
                                    </div>
                                </div>
                            ))}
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
                            <div className="p-4 border rounded-lg bg-slate-50">
                                <p className="font-semibold text-sm">Class 9 - Science</p>
                                <p className="text-xs text-slate-500">Tomorrow, 09:00 AM</p>
                            </div>
                            <div className="p-4 border rounded-lg bg-slate-50">
                                <p className="font-semibold text-sm">Class 10 - Mathematics</p>
                                <p className="text-xs text-slate-500">Tomorrow, 11:00 AM</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
