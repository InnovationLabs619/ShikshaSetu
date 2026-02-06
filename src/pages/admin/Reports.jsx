import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Reports() {
    const navigate = useNavigate();

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">Detailed Reports</h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>School-wise Participation</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 border-b">
                                <tr>
                                    <th className="px-6 py-3 font-medium text-slate-500">School Name</th>
                                    <th className="px-6 py-3 font-medium text-slate-500">District</th>
                                    <th className="px-6 py-3 font-medium text-slate-500">Teachers</th>
                                    <th className="px-6 py-3 font-medium text-slate-500">Sessions (This Month)</th>
                                    <th className="px-6 py-3 font-medium text-slate-500">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="border-b hover:bg-slate-50/50">
                                    <td className="px-6 py-4 font-medium">Govt High School, Kampur</td>
                                    <td className="px-6 py-4">Nagaon</td>
                                    <td className="px-6 py-4">12</td>
                                    <td className="px-6 py-4">85</td>
                                    <td className="px-6 py-4"><span className="text-green-600 font-medium">Excellent</span></td>
                                </tr>
                                <tr className="border-b hover:bg-slate-50/50">
                                    <td className="px-6 py-4 font-medium">Model School, Raha</td>
                                    <td className="px-6 py-4">Nagaon</td>
                                    <td className="px-6 py-4">8</td>
                                    <td className="px-6 py-4">42</td>
                                    <td className="px-6 py-4"><span className="text-yellow-600 font-medium">Average</span></td>
                                </tr>
                                <tr className="border-b hover:bg-slate-50/50">
                                    <td className="px-6 py-4 font-medium">Girls Higher Secondary</td>
                                    <td className="px-6 py-4">Nagaon</td>
                                    <td className="px-6 py-4">15</td>
                                    <td className="px-6 py-4">20</td>
                                    <td className="px-6 py-4"><span className="text-red-600 font-medium">Action Needed</span></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
