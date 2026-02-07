import React, { useRef, useState } from 'react';
import { Button } from './ui/Button';
import { Video, StopCircle, Download, MonitorPlay } from 'lucide-react';

export default function SessionRecorder({ onRecordingComplete }) {
    const videoRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const [recording, setRecording] = useState(false);
    const [recordedChunks, setRecordedChunks] = useState([]);
    const [videoBlob, setVideoBlob] = useState(null);
    const [stream, setStream] = useState(null);

    const startPreview = async () => {
        try {
            const userStream = await navigator.mediaDevices.getUserMedia({
                video: { width: 1280, height: 720 },
                audio: true
            });

            setStream(userStream);
            if (videoRef.current) {
                videoRef.current.srcObject = userStream;
            }
        } catch (err) {
            console.error("Error accessing camera:", err);
            // alert("Could not access camera/microphone. Please check permissions."); 
        }
    };

    const chunksRef = useRef([]);

    React.useEffect(() => {
        startPreview();
        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const startRecording = async () => {
        if (!stream) {
            await startPreview();
        }

        // Ensure stream is ready
        if (!stream) return;

        chunksRef.current = []; // Reset chunks

        try {
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                // Combine chunks into a blob
                const blob = new Blob(chunksRef.current, { type: 'video/webm' });
                setVideoBlob(blob);
                if (onRecordingComplete) onRecordingComplete(blob);

                // Keep stream active for retakes unless explicitly stopped? 
                // Unclear req, but let's NOT stop tracks here to allow new recording
                // Actually, if we want to preview again, we keep tracks?
                // The original code stopped tracks. Let's keep them so user can see themselves
                // But if they download/leave, we should stop. 
                // Let's rely on cleanup effect.
            };

            mediaRecorder.start();
            setRecording(true);
        } catch (err) {
            console.error("Error starting recorder:", err);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && recording) {
            mediaRecorderRef.current.stop();
            setRecording(false);
        }
    };

    const downloadVideo = () => {
        if (videoBlob) {
            const url = URL.createObjectURL(videoBlob);
            const a = document.createElement('a');
            document.body.appendChild(a);
            a.style = 'display: none';
            a.href = url;
            a.download = `session-recording-${Date.now()}.webm`;
            a.click();
            window.URL.revokeObjectURL(url);
        }
    };

    return (
        <div className="w-full flex flex-col gap-4">
            <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden border border-slate-200">
                {!videoBlob ? (
                    <video
                        ref={videoRef}
                        autoPlay
                        muted
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-500">
                        <p>Recording Saved. ready to download.</p>
                    </div>
                )}

                {recording && (
                    <div className="absolute top-4 right-4 flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded-full text-sm animate-pulse">
                        <div className="w-2 h-2 rounded-full bg-white"></div>
                        Recording...
                    </div>
                )}
            </div>

            <div className="flex gap-4 justify-center">
                {!recording && !videoBlob && (
                    <Button onClick={startRecording} className="w-full sm:w-auto">
                        <Video className="mr-2 h-4 w-4" /> Start Recording
                    </Button>
                )}

                {recording && (
                    <Button onClick={stopRecording} variant="destructive" className="w-full sm:w-auto">
                        <StopCircle className="mr-2 h-4 w-4" /> Stop Recording
                    </Button>
                )}

                {videoBlob && (
                    <div className="flex gap-2 w-full">
                        <Button onClick={downloadVideo} variant="outline" className="flex-1">
                            <Download className="mr-2 h-4 w-4" /> Download Video
                        </Button>
                        <Button onClick={() => { setVideoBlob(null); setRecordedChunks([]); }} variant="ghost">
                            New Recording
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
