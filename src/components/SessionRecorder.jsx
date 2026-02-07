import React, { useRef, useState } from 'react';
import { Button } from './ui/Button';
import { Video, StopCircle, Download, MonitorPlay } from 'lucide-react';

export default function SessionRecorder({ onRecordingComplete, teacherId }) {
    const videoRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const [recording, setRecording] = useState(false);
    const [recordedChunks, setRecordedChunks] = useState([]);
    const [videoBlob, setVideoBlob] = useState(null);
    const [stream, setStream] = useState(null);
    const [videoUrl, setVideoUrl] = useState(null);

    // Smart Recording State
    const [analysisStatus, setAnalysisStatus] = useState('idle'); // idle, recording, paused
    const [pauseReason, setPauseReason] = useState('');
    const analysisIntervalRef = useRef(null);

    // Create/Revoke URL for videoBlob
    React.useEffect(() => {
        if (videoBlob) {
            const url = URL.createObjectURL(videoBlob);
            setVideoUrl(url);
            return () => URL.revokeObjectURL(url);
        } else {
            setVideoUrl(null);
        }
    }, [videoBlob]);

    // Re-attach stream to video element when returning to preview mode
    React.useEffect(() => {
        if (!videoBlob && videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [videoBlob, stream]);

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
            if (analysisIntervalRef.current) clearInterval(analysisIntervalRef.current);
        };
    }, []);

    // Frame Analysis Loop
    const analyzeFrame = async () => {
        if (!stream || !videoRef.current) return;

        try {
            // Capture frame
            const canvas = document.createElement('canvas');
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(videoRef.current, 0, 0);

            canvas.toBlob(async (blob) => {
                if (!blob) return;

                const formData = new FormData();
                formData.append('image', blob);
                if (teacherId) formData.append('teacher_id', teacherId);

                try {
                    const res = await fetch('http://localhost:5000/api/analyze_stream', {
                        method: 'POST',
                        headers: { 'X-API-KEY': 'shiksha-secure-key-2024' },
                        body: formData
                    });
                    const data = await res.json();

                    if (data.status === 'PAUSE') {
                        setAnalysisStatus('paused');
                        setPauseReason(data.reason);
                        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                            mediaRecorderRef.current.pause();
                        }
                    } else if (data.status === 'RECORD') {
                        setAnalysisStatus('recording');
                        setPauseReason('');
                        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
                            mediaRecorderRef.current.resume();
                        }
                    }

                } catch (err) {
                    console.error("Analysis Error:", err);
                }
            }, 'image/jpeg', 0.8);
        } catch (err) {
            console.error("Frame capture error:", err);
        }
    };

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

                // Stop analysis
                if (analysisIntervalRef.current) {
                    clearInterval(analysisIntervalRef.current);
                    analysisIntervalRef.current = null;
                }
                setAnalysisStatus('idle');
            };

            mediaRecorder.start();
            setRecording(true);
            setAnalysisStatus('recording'); // Assume recording starts

            // Start Analysis Loop
            analysisIntervalRef.current = setInterval(analyzeFrame, 1000); // Check every 1s

        } catch (err) {
            console.error("Error starting recorder:", err);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && recording) {
            // If paused, resume briefly to stop correctly? calling stop on paused recorder works fine.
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
                    <video
                        src={videoUrl}
                        controls
                        className="w-full h-full object-contain bg-black"
                    />
                )}

                {/* Status Overlays */}
                {recording && analysisStatus === 'recording' && (
                    <div className="absolute top-4 right-4 flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded-full text-sm animate-pulse">
                        <div className="w-2 h-2 rounded-full bg-white"></div>
                        Recording...
                    </div>
                )}

                {recording && analysisStatus === 'paused' && (
                    <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white backdrop-blur-sm">
                        <StopCircle className="w-12 h-12 mb-2 text-yellow-400" />
                        <h3 className="text-xl font-bold">Auto-Paused</h3>
                        <p className="text-yellow-200">{pauseReason || "Smart Protection Active"}</p>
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
                        <StopCircle className="mr-2 h-4 w-4" /> Stop Session
                    </Button>
                )}

                {videoBlob && (
                    <div className="flex gap-2 w-full">
                        <Button onClick={downloadVideo} variant="outline" className="flex-1">
                            <Download className="mr-2 h-4 w-4" /> Download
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
