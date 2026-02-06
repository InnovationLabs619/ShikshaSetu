import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { BarChart, Users, BookOpen, AlertCircle, Download } from 'lucide-react';

export default function AdminDashboard() {

    // Mock Stats
    const stats = [
        { label: 'Active Schools', value: '42', icon: BookOpen, color: 'text-blue-600', sub: '+2 this month' },
        { label: 'Active Teachers', value: '156', icon: Users, color: 'text-green-600', sub: '92% participation' },
        { label: 'Total Sessions', value: '1,248', icon: BarChart, color: 'text-purple-600', sub: 'Last 30 days' },
        { label: 'Low Coverage Alerts', value: '3', icon: AlertCircle, color: 'text-red-600', sub: 'Requires attention' },
    ];

    const coverageData = [
        { subject: 'Mathematics', sessions: 450, coverage: 85 },
        { subject: 'Science', sessions: 380, coverage: 72 },
        { subject: 'English', sessions: 320, coverage: 65 },
        { subject: 'Social Studies', sessions: 290, coverage: 60 },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">District Overview</h1>
                    <p className="text-slate-500">Nagaon District • Academic Year 2024-25</p>
                </div>
                <Button variant="outline">
                    <Download className="mr-2 h-4 w-4" /> Export Report
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
                                <p className="text-xs text-slate-500 mt-1">{stat.sub}</p>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Subject Coverage Analysis</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {coverageData.map((item) => (
                                <div key={item.subject} className="space-y-1">
                                    <div className="flex justify-between text-sm">
                                        <span className="font-medium">{item.subject}</span>
                                        <span className="text-slate-500">{item.coverage}% Target Met</span>
                                    </div>
                                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-primary rounded-full transition-all"
                                            style={{ width: `${item.coverage}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Recent Activity Log</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="flex items-start gap-3 text-sm pb-3 border-b last:border-0 last:pb-0">
                                    <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                                        <Users className="h-4 w-4 text-slate-500" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-slate-900">New Session Uploaded</p>
                                        <p className="text-slate-500">Teacher Amit Kumar uploaded "Class 10 Math" session.</p>
                                        <p className="text-xs text-slate-400 mt-0.5">2 hours ago</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
