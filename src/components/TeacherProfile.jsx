import React, { useState } from 'react';
import { Button } from './ui/Button';
import { Upload, User, CheckCircle, AlertCircle } from 'lucide-react';

export default function TeacherProfile() {
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [status, setStatus] = useState('idle'); // idle, success, error
    const [message, setMessage] = useState('');

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setStatus('idle');
            setMessage('');
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            setStatus('error');
            setMessage('Please select a photo first.');
            return;
        }

        setUploading(true);
        setStatus('idle');

        try {
            const formData = new FormData();
            formData.append('image', selectedFile);
            formData.append('teacher_id', 'teacher1'); // Hardcoded for prototype

            const response = await fetch('http://localhost:5000/api/upload_reference', {
                method: 'POST',
                headers: {
                    // API Key header might be needed if backend requires it globally, 
                    // but app.py only checks it in `before_request` for specific endpoints?
                    // Let's check app.py again. It checks globally except OPTIONS and health.
                    // So we MUST send it.
                    'X-API-KEY': 'shiksha-secure-key-2024'
                },
                body: formData,
            });

            const data = await response.json();

            if (response.ok && data.success) {
                setStatus('success');
                setMessage('Profile photo updated successfully!');
            } else {
                setStatus('error');
                setMessage(data.error || 'Failed to upload photo.');
            }
        } catch (err) {
            console.error(err);
            setStatus('error');
            setMessage('Server connection failed.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-slate-800 mb-8">My Profile</h1>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex items-center gap-4">
                    <div className="bg-blue-100 p-3 rounded-full">
                        <User className="w-8 h-8 text-blue-600" />
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-slate-800">Amit Kumar</h2>
                        <p className="text-slate-500 text-sm">Teacher ID: teacher1</p>
                    </div>
                </div>

                <div className="p-8">
                    <div className="mb-6">
                        <h3 className="text-lg font-medium text-slate-700 mb-2">Face Recognition Reference</h3>
                        <p className="text-slate-500 text-sm mb-4">
                            Upload a clear photo of your face. This will be used for automated attendance verification.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-8 items-start">
                            {/* Preview Area */}
                            <div className="w-full sm:w-64 aspect-square bg-slate-50 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden relative group">
                                {previewUrl ? (
                                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="text-center p-4">
                                        <User className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                                        <span className="text-slate-400 text-sm">No photo uploaded</span>
                                    </div>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex-1 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Select New Photo
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileSelect}
                                        className="block w-full text-sm text-slate-500
                                            file:mr-4 file:py-2 file:px-4
                                            file:rounded-full file:border-0
                                            file:text-sm file:font-semibold
                                            file:bg-blue-50 file:text-blue-700
                                            hover:file:bg-blue-100
                                        "
                                    />
                                </div>

                                <Button
                                    onClick={handleUpload}
                                    disabled={!selectedFile || uploading}
                                    className="w-full sm:w-auto"
                                >
                                    {uploading ? 'Uploading...' : 'Save Profile Photo'}
                                    {!uploading && <Upload className="ml-2 h-4 w-4" />}
                                </Button>

                                {status === 'success' && (
                                    <div className="p-3 bg-green-50 text-green-700 rounded-lg flex items-center text-sm">
                                        <CheckCircle className="w-4 h-4 mr-2" />
                                        {message}
                                    </div>
                                )}

                                {status === 'error' && (
                                    <div className="p-3 bg-red-50 text-red-700 rounded-lg flex items-center text-sm">
                                        <AlertCircle className="w-4 h-4 mr-2" />
                                        {message}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
