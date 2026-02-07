import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Video, Upload, ArrowLeft } from 'lucide-react';
import FaceCapture from '../../components/FaceCapture';
import SessionRecorder from '../../components/SessionRecorder';

import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

export default function CreateSession() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [isVerified, setIsVerified] = useState(false);

    // Form State
    const [classGrade, setClassGrade] = useState("Class 1");
    const [subject, setSubject] = useState("Mathematics");
    const [topic, setTopic] = useState("");
    const [period, setPeriod] = useState("");
    const [scheduledAt, setScheduledAt] = useState("");

    // Video State
    const [recordedVideo, setRecordedVideo] = useState(null);

    // Use teacher_id from profile (merged into user object by TeacherProfile) or fallback
    const teacherId = user?.teacher_id || 'teacher1';
    // Fallback school_id if not in profile yet (should be there if profile loaded)
    const schoolId = user?.school_id || 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!isVerified) {
            alert('Please verify your identity using the camera first.');
            return;
        }

        if (!user) {
            alert('You must be logged in to create a session.');
            return;
        }

        setLoading(true);
        try {
            let videoUrl = null;

            if (recordedVideo) {
                // Upload Video
                const fileName = `session_${user.id}_${Date.now()}.webm`;
                const { data: uploadData, error: uploadError } = await supabase.storage
                    .from('videos')
                    .upload(fileName, recordedVideo);

                if (uploadError) {
                    console.error("Upload error:", uploadError);
                    throw new Error("Failed to upload video. Please try again.");
                }

                const { data: urlData } = supabase.storage
                    .from('videos')
                    .getPublicUrl(fileName);

                videoUrl = urlData.publicUrl;
            }

            const newSession = {
                teacher_id: user.id, // Links to auth.users (and profile)
                school_id: schoolId,
                class_grade: classGrade,
                subject: subject,
                topics_covered: topic,
                period: period || "Period 1",
                duration_seconds: 0, // Initial
                created_at: new Date(),
                scheduled_at: scheduledAt ? new Date(scheduledAt) : new Date(), // Use scheduled time or now
                video_url: videoUrl
            };

            const { data, error } = await supabase
                .from('sessions')
                .insert([newSession])
                .select();

            if (error) throw error;

            alert(scheduledAt ? 'Session scheduled successfully!' : 'Session uploaded successfully!');
            navigate('/teacher/dashboard'); // Go to Dashboard to see it
        } catch (error) {
            console.error('Error creating session:', error);
            alert(`Failed to create session: ${error.message}`);
        } finally {
            setLoading(false);
        }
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
                    {!isVerified ? (
                        <>
                            <p className="text-sm text-slate-500 mb-4">
                                To maintain attendance records, please verify your presence before starting the session.
                            </p>
                            <FaceCapture onVerify={setIsVerified} teacherId={teacherId} />
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center p-6 bg-green-50 rounded-lg border border-green-100">
                            <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-medium text-green-900">Identity Verified</h3>
                            <p className="text-sm text-green-600 mt-1">Camera released for session recording.</p>
                        </div>
                    )}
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
                                <select
                                    value={classGrade}
                                    onChange={(e) => setClassGrade(e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                >
                                    {[...Array(12)].map((_, i) => (
                                        <option key={i + 1} value={`Class ${i + 1}`}>Class {i + 1}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Subject</label>
                                <select
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                >
                                    {[
                                        "Assamese", "Bengali", "Biology", "Business Studies",
                                        "Chemistry", "Computer Science", "Economics", "English",
                                        "Environmental Studies", "Geography", "Hindi", "History",
                                        "Mathematics", "Physics", "Political Science", "Sanskrit",
                                        "Science", "Social Studies", "Telugu"
                                    ].map((subj) => (
                                        <option key={subj} value={subj}>{subj}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Topic / Chapter Name</label>
                            <Input
                                placeholder="e.g. Trigonomerty - Introduction"
                                required
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Period (Optional)</label>
                                <Input
                                    placeholder="e.g. Period 2"
                                    value={period}
                                    onChange={(e) => setPeriod(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Schedule for (Optional)</label>
                                <Input
                                    type="datetime-local"
                                    value={scheduledAt}
                                    onChange={(e) => setScheduledAt(e.target.value)}
                                    min={new Date().toISOString().slice(0, 16)}
                                />
                            </div>
                        </div>

                        {!scheduledAt && (
                            <div className="pt-4 pb-2">
                                <p className="text-sm font-medium mb-2">Completion Mode</p>
                                <SessionRecorder
                                    teacherId={teacherId}
                                    onRecordingComplete={(blob) => {
                                        console.log("Recorded blob:", blob);
                                        setRecordedVideo(blob);
                                    }}
                                />
                            </div>
                        )}
                    </form>
                </CardContent>
                <CardFooter className="justify-end space-x-2">
                    <Button variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
                    <Button type="submit" form="create-session-form" disabled={loading || !isVerified}>
                        {loading ? 'Processing...' : (scheduledAt ? 'Schedule Session' : 'Create Session')}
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
