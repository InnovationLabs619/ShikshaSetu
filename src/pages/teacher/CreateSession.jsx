import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Video, Upload, ArrowLeft } from 'lucide-react';
import FaceCapture from '../../components/FaceCapture';
import SessionRecorder from '../../components/SessionRecorder';

export default function CreateSession() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [isVerified, setIsVerified] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!isVerified) {
            alert('Please verify your identity using the camera first.');
            return;
        }

        setLoading(true);
        // Mock save
        setTimeout(() => {
            setLoading(false);
            navigate('/teacher/sessions');
        }, 1000);
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <Button variant="ghost" className="pl-0 hover:bg-transparent" onClick={() => navigate(-1)}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>

            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">New Teaching Session</h1>
                <p className="text-slate-500">Record a board-focused class or upload an existing session.</p>
            </div>

            <Card className="border shadow-sm">
                <CardHeader>
                    <CardTitle>1. Identity Verification</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-slate-500 mb-4">
                        To maintain attendance records, please verify your presence before starting the session.
                    </p>
                    <FaceCapture onVerify={setIsVerified} teacherId="teacher1" />
                </CardContent>
            </Card>

            <Card className={!isVerified ? 'opacity-50 pointer-events-none' : ''}>
                <CardHeader>
                    <CardTitle>2. Session Details</CardTitle>
                </CardHeader>
                <CardContent>
                    <form id="create-session-form" onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Class / Standard</label>
                                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                                    {[...Array(12)].map((_, i) => (
                                        <option key={i + 1}>Class {i + 1}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Subject</label>
                                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                                    {[
                                        "Assamese", "Bengali", "Biology", "Business Studies",
                                        "Chemistry", "Computer Science", "Economics", "English",
                                        "Environmental Studies", "Geography", "Hindi", "History",
                                        "Mathematics", "Physics", "Political Science", "Sanskrit",
                                        "Science", "Social Studies", "Telugu"
                                    ].map((subject) => (
                                        <option key={subject}>{subject}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Topic / Chapter Name</label>
                            <Input placeholder="e.g. Trigonomerty - Introduction" required />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Period (Optional)</label>
                            <Input placeholder="e.g. Period 2" />
                        </div>

                        <div className="pt-4 pb-2">
                            <p className="text-sm font-medium mb-2">Completion Mode</p>
                            <SessionRecorder
                                onRecordingComplete={(blob) => {
                                    console.log("Recorded blob:", blob);
                                    // Here we would upload the blob in a real app
                                    // For now, we assume the user downloads it
                                }}
                            />
                        </div>
                    </form>
                </CardContent>
                <CardFooter className="justify-end space-x-2">
                    <Button variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
                    <Button type="submit" form="create-session-form" disabled={loading || !isVerified}>
                        {loading ? 'Creating...' : 'Create Session'}
                    </Button>
                </CardFooter>
            </Card>

            <div className="bg-blue-50 border border-blue-200 rounded-md p-4 text-sm text-blue-800">
                <p className="font-semibold flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600"></span>
                    Privacy Reminder
                </p>
                <p className="mt-1 ml-3.5">
                    Please ensure the camera is focused only on the blackboard. Avoid capturing student faces or voices.
                </p>
            </div>
        </div>
    );
}
