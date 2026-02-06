import React, { useRef, useState, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Button } from './ui/Button';
import { Camera, RefreshCw, CheckCircle, Eye } from 'lucide-react';
import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

export default function FaceCapture({ onVerify, teacherId }) {
    const webcamRef = useRef(null);
    const [imgSrc, setImgSrc] = useState(null);
    const [verifying, setVerifying] = useState(false);
    const [status, setStatus] = useState('idle'); // idle, loading_model, scanning, captured, verifying, success, failure
    const [errorMsg, setErrorMsg] = useState('');
    const [faceLandmarker, setFaceLandmarker] = useState(null);
    const [blinkCount, setBlinkCount] = useState(0);
    const requestRef = useRef();

    // Load MediaPipe FaceLandmarker
    useEffect(() => {
        const loadModel = async () => {
            setStatus('loading_model');
            try {
                const filesetResolver = await FilesetResolver.forVisionTasks(
                    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
                );
                const landmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
                    baseOptions: {
                        modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
                        delegate: "GPU"
                    },
                    outputFaceBlendshapes: true,
                    runningMode: "VIDEO",
                    numFaces: 1
                });
                setFaceLandmarker(landmarker);
                setStatus('scanning');
            } catch (err) {
                console.error("Failed to load face landmarker:", err);
                setErrorMsg("Failed to load face detection model. Please refresh.");
                setStatus('failure');
            }
        };
        loadModel();
    }, []);

    const capture = useCallback(() => {
        if (webcamRef.current) {
            const imageSrc = webcamRef.current.getScreenshot();
            setImgSrc(imageSrc);
            setStatus('captured');
            cancelAnimationFrame(requestRef.current); // Stop scanning loop
        }
    }, [webcamRef]);

    // Blink Detection Logic
    const detectBlink = (landmarks) => {
        // Eye Aspect Ratio (EAR) approximation or using blendshapes
        // MediaPipe FaceLandmarker provides blendshapes which is easier!
        // Blendshape indices: 9 (eyeBlinkLeft), 10 (eyeBlinkRight)

        // However, looking at standard blendshapes list:
        // eyeBlinkLeft: index 9
        // eyeBlinkRight: index 10
        // Values are 0.0 (open) to 1.0 (closed)

        // But we need to access categories from the result
        return false; // logic moved to predict loop for cleaner access
    };

    const predictWebcam = useCallback(() => {
        if (status !== 'scanning' || !faceLandmarker || !webcamRef.current || !webcamRef.current.video) return;

        let startTimeMs = performance.now();
        const video = webcamRef.current.video;

        if (video.currentTime > 0 && !video.paused && !video.ended) {
            const results = faceLandmarker.detectForVideo(video, startTimeMs);

            if (results.faceBlendshapes && results.faceBlendshapes.length > 0) {
                const blendshapes = results.faceBlendshapes[0].categories;

                // Find blink scores
                const eyeBlinkLeft = blendshapes.find(s => s.categoryName === 'eyeBlinkLeft')?.score || 0;
                const eyeBlinkRight = blendshapes.find(s => s.categoryName === 'eyeBlinkRight')?.score || 0;

                // Determine if currently blinking (eyes closed)
                const isBlinking = eyeBlinkLeft > 0.5 && eyeBlinkRight > 0.5;

                // Logic: Detect transition from Blinking (Closed) -> Not Blinking (Open)
                setBlinkCount(prev => {
                    // prev here acts as "wasBlinking" state tracker (0 = open, 1 = closed/blinking)
                    // If we were not blinking (0) and now are (isBlinking), set to 1
                    if (prev === 0 && isBlinking) {
                        return 1; // Eyes closed
                    }
                    // If we were blinking (1) and now are NOT (isBlinking=false), Capture!
                    if (prev === 1 && !isBlinking) {
                        // We need to trigger capture, but we can't trigger side-effect in setter.
                        // So we set to 2 to signal "Capture Now" in useEffect
                        return 2;
                    }
                    return prev; // No change
                });
            }
        }
        requestRef.current = requestAnimationFrame(predictWebcam);
    }, [faceLandmarker, status]); // Removed capture from dependency to avoid loop issues, handled in effect

    // Effect to handle the capture trigger when blink cycle is complete
    useEffect(() => {
        if (blinkCount === 2) {
            // Wait a tiny bit for eyes to be fully wide open
            setTimeout(() => {
                capture();
            }, 200);
            setBlinkCount(0); // Reset
        }
    }, [blinkCount, capture]);

    useEffect(() => {
        if (status === 'scanning' && faceLandmarker) {
            requestRef.current = requestAnimationFrame(predictWebcam);
        }
        return () => cancelAnimationFrame(requestRef.current);
    }, [status, faceLandmarker, predictWebcam]);


    const retake = () => {
        setImgSrc(null);
        setStatus('scanning'); // Go back to scanning mode
        setErrorMsg('');
        setBlinkCount(0);
    };

    const verify = async () => {
        if (!imgSrc) return;
        setVerifying(true);
        setStatus('verifying');

        try {
            // Convert base64 to blob
            const res = await fetch(imgSrc);
            const blob = await res.blob();
            const file = new File([blob], "capture.jpg", { type: "image/jpeg" });

            const formData = new FormData();
            formData.append('image', file);
            formData.append('teacher_id', teacherId || 'teacher1');

            // Call Mark Attendance endpoint instead of Verify
            const response = await fetch('http://localhost:5000/api/mark_attendance', {
                method: 'POST',
                headers: {
                    'X-API-KEY': 'shiksha-secure-key-2024'
                },
                body: formData,
            });

            const data = await response.json();

            if (data.success) {
                setStatus('success');
                onVerify(true);
            } else {
                setStatus('failure');
                setErrorMsg(data.error || 'Failed to mark attendance.');
                onVerify(false);
            }
        } catch (err) {
            console.error(err);
            setStatus('failure');
            setErrorMsg('Server connection failed. Is the Python backend running?');
        } finally {
            setVerifying(false);
        }
    };

    return (
        <div className="flex flex-col items-center space-y-4 p-4 border rounded-lg bg-slate-50">
            <div className="relative rounded-lg overflow-hidden border-2 border-slate-200 shadow-sm w-full max-w-sm aspect-video bg-black">
                {imgSrc ? (
                    <img src={imgSrc} alt="captued" className="w-full h-full object-cover" />
                ) : (
                    <>
                        <Webcam
                            audio={false}
                            ref={webcamRef}
                            screenshotFormat="image/jpeg"
                            className="w-full h-full object-cover transform scale-x-[-1]" // Mirror mode
                            videoConstraints={{ facingMode: "user" }}
                        />
                        {status === 'loading_model' && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white">
                                Loading AI Model...
                            </div>
                        )}
                        {status === 'scanning' && (
                            <div className="absolute bottom-4 left-0 right-0 text-center">
                                <span className="bg-black/60 text-white px-3 py-1 rounded-full text-sm flex items-center justify-center gap-2 mx-auto w-fit">
                                    <Eye className="w-4 h-4" /> Blink both eyes to Mark Attendance
                                </span>
                            </div>
                        )}
                    </>
                )}

                {status === 'success' && (
                    <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                        <CheckCircle className="h-16 w-16 text-green-500 bg-white rounded-full p-2" />
                    </div>
                )}
            </div>

            <div className="flex gap-2 w-full max-w-sm">
                {(status === 'scanning' || status === 'idle') && (
                    <Button onClick={capture} className="w-full">
                        <Camera className="mr-2 h-4 w-4" /> Manual Capture
                    </Button>
                )}

                {status === 'captured' && (
                    <>
                        <Button variant="outline" onClick={retake} className="flex-1">
                            <RefreshCw className="mr-2 h-4 w-4" /> Retake
                        </Button>
                        <Button onClick={verify} className="flex-1" disabled={verifying}>
                            {verifying ? 'Submitting...' : 'Mark Attendance'}
                        </Button>
                    </>
                )}

                {status === 'failure' && (
                    <Button variant="destructive" onClick={retake} className="w-full">
                        Try Again
                    </Button>
                )}
            </div>

            {errorMsg && (
                <p className="text-sm text-red-600 font-medium text-center bg-red-50 p-2 rounded w-full">
                    {errorMsg}
                </p>
            )}

            {status === 'success' && (
                <p className="text-sm text-green-600 font-medium text-center">
                    Attendance Marked Successfully!
                </p>
            )}
        </div>
    );
}
