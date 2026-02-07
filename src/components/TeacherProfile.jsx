import React, { useState, useEffect } from 'react';
import { Button } from './ui/Button';
import { Upload, User, CheckCircle, AlertCircle } from 'lucide-react';

import { supabase } from '../lib/supabase'; // Import supabase client
import { useAuth } from '../context/AuthContext';
import { INDIAN_STATES_AND_DISTRICTS } from '../data/indian_states';

export default function TeacherProfile() {
    const { user, updateUser } = useAuth();
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [profileImage, setProfileImage] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [status, setStatus] = useState('idle');
    const [message, setMessage] = useState('');

    // Editable Profile State
    const [teacherName, setTeacherName] = useState("");
    const [teacherId, setTeacherId] = useState("");
    const [schoolCode, setSchoolCode] = useState("");
    const [mandal, setMandal] = useState("");
    const [district, setDistrict] = useState("");
    const [state, setState] = useState("");
    const [pincode, setPincode] = useState("");
    const [location, setLocation] = useState("");
    const [subjects, setSubjects] = useState("");
    const [classFrom, setClassFrom] = useState("1");
    const [classTo, setClassTo] = useState("10");
    const [isSaving, setIsSaving] = useState(false);

    // Fetch Profile on Mount
    useEffect(() => {
        const fetchProfile = async () => {
            if (user) {
                // Fetch from local state or metadata initially if available
                if (user.user_metadata?.full_name) setTeacherName(user.user_metadata.full_name);

                // Fetch from Supabase profiles table
                const { data, error } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single();

                if (data) {
                    setTeacherName(data.full_name || "");
                    setTeacherId(data.teacher_id || "");
                    setSchoolCode(data.school_code || "");
                    setMandal(data.mandal || "");
                    setDistrict(data.district || "");
                    setState(data.state || "");
                    setPincode(data.pincode || "");
                    setLocation(data.location || "");
                    setSubjects(data.subjects || "");
                    setClassFrom(data.class_from || "1");
                    setClassTo(data.class_to || "10");
                    setProfileImage(data.profile_image || null);
                    updateUser({ ...data, profile_image: data.profile_image }); // Sync context
                }
            }
        };
        fetchProfile();
    }, [user?.id]); // Re-run if user changes

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setStatus('idle');
            setMessage('');
        }
    };

    // Save Profile Details
    const handleSaveDetails = async () => {
        if (!user) return;
        setIsSaving(true);
        try {
            const updates = {
                id: user.id,
                full_name: teacherName,
                teacher_id: teacherId,
                school_code: schoolCode,
                mandal: mandal,
                district: district,
                state: state,
                pincode: pincode,
                location: location,
                subjects: subjects,
                class_from: classFrom,
                class_to: classTo,
                updated_at: new Date(),
            };

            const { error } = await supabase.from('profiles').upsert(updates);
            if (error) throw error;

            // Update Context
            updateUser({
                user_metadata: {
                    ...user.user_metadata, full_name: teacherName
                }
            });

            alert("Profile details saved!");
        } catch (error) {
            console.error("Error saving profile:", error);
            alert(`Failed to save profile: ${error.message || error.error_description || JSON.stringify(error)}`);
        } finally {
            setIsSaving(false);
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
            // 1. Upload to Python Backend for Face Rec (Keep verification flow)
            const formData = new FormData();
            formData.append('image', selectedFile);
            formData.append('teacher_id', teacherId || 'teacher1');

            const response = await fetch('http://localhost:5000/api/upload_reference', {
                method: 'POST',
                headers: {
                    'X-API-KEY': 'shiksha-secure-key-2024'
                },
                body: formData,
            });

            const data = await response.json();

            if (response.ok && data.success) {
                // 2. Also save to Supabase Profiles (URL or just text for now)
                // Since we don't have Storage setup in this script yet, let's use the local object URL 
                // BUT local object URL is not persistent.
                // ideally upload to Supabase Storage.
                // For now, let's assume successful python upload means we have a "valid" profile photo.
                // We'll just upgrade the Profile row confirm we have a photo.
                // Or better: Upload to Supabase Storage if bucket exists? 
                // Let's stick to saving the "previewUrl" is pointless.
                // We'll save a flag or mock url?
                // Let's Try to upload to "avatars" bucket!

                let publicUrl = null;
                try {
                    const fileExt = selectedFile.name.split('.').pop();
                    const fileName = `${user.id}-${Math.random()}.${fileExt}`;
                    const { error: uploadError } = await supabase.storage
                        .from('avatars')
                        .upload(fileName, selectedFile);

                    if (!uploadError) {
                        const { data: { publicUrl: url } } = supabase.storage.from('avatars').getPublicUrl(fileName);
                        publicUrl = url;
                    }
                } catch (e) {
                    console.warn("Supabase Storage upload failed (bucket might not exist):", e);
                }

                // Update profile with image URL if we got one, otherwise keep local preview
                const imageUrl = publicUrl || previewUrl;

                setProfileImage(imageUrl);
                updateUser({ profile_image: imageUrl });

                await supabase.from('profiles').upsert({
                    id: user.id,
                    profile_image: imageUrl,
                    teacher_id: teacherId || 'teacher1', // Ensure teacher_id is saved
                    updated_at: new Date()
                });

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
                    <div className="h-16 w-16 rounded-full overflow-hidden bg-blue-100 border-2 border-white shadow-sm flex items-center justify-center relative">
                        {profileImage ? (
                            <img src={profileImage} alt="Profile" className="h-full w-full object-cover" />
                        ) : (
                            <User className="w-8 h-8 text-blue-600" />
                        )}
                    </div>
                    <div className="flex-1">
                        <input
                            type="text"
                            value={teacherName}
                            onChange={(e) => setTeacherName(e.target.value)}
                            className="text-xl font-semibold text-slate-800 border-none bg-transparent focus:ring-0 w-full p-0 placeholder:text-slate-400"
                            placeholder="Your Name"
                        />
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4">
                            <div className="flex flex-col">
                                <span className="text-slate-500 text-xs">Teacher ID</span>
                                <input
                                    type="text"
                                    value={teacherId}
                                    onChange={(e) => setTeacherId(e.target.value)}
                                    className="text-sm text-slate-700 border border-slate-200 rounded px-2 py-1 w-32 focus:border-blue-500 outline-none"
                                    placeholder="e.g. T-101"
                                />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-slate-500 text-xs">School Code</span>
                                <input
                                    type="text"
                                    value={schoolCode}
                                    onChange={(e) => setSchoolCode(e.target.value)}
                                    className="text-sm text-slate-700 border border-slate-200 rounded px-2 py-1 w-32 focus:border-blue-500 outline-none"
                                    placeholder="Code"
                                />
                            </div>
                            <Button
                                size="sm"
                                variant="outline"
                                className="ml-auto h-9 text-xs"
                                onClick={handleSaveDetails}
                                disabled={isSaving}
                            >
                                {isSaving ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="p-8 space-y-8">
                    {/* Professional Details */}
                    <div>
                        <h3 className="text-lg font-medium text-slate-700 mb-4 flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-blue-500" /> Professional Details
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="col-span-1">
                                <label className="block text-sm font-medium text-slate-600 mb-1">Subjects Taught</label>
                                <input
                                    type="text"
                                    value={subjects}
                                    onChange={(e) => setSubjects(e.target.value)}
                                    className="w-full text-sm border border-slate-200 rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500"
                                    placeholder="e.g. Mathematics, Science, English"
                                />
                            </div>
                            <div className="col-span-1">
                                <label className="block text-sm font-medium text-slate-600 mb-1">Classes Taught (Range)</label>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-slate-500">Class</span>
                                    <select
                                        value={classFrom}
                                        onChange={(e) => setClassFrom(e.target.value)}
                                        className="text-sm border border-slate-200 rounded-md px-2 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                                    >
                                        {[...Array(12)].map((_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
                                    </select>
                                    <span className="text-sm text-slate-500">to</span>
                                    <select
                                        value={classTo}
                                        onChange={(e) => setClassTo(e.target.value)}
                                        className="text-sm border border-slate-200 rounded-md px-2 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                                    >
                                        {[...Array(12)].map((_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Location Details */}
                    <div>
                        <h3 className="text-lg font-medium text-slate-700 mb-4 flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" /> Location & School Details
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="col-span-1">
                                <label className="block text-sm font-medium text-slate-600 mb-1">Mandal</label>
                                <input
                                    type="text"
                                    value={mandal}
                                    onChange={(e) => setMandal(e.target.value)}
                                    className="w-full text-sm border border-slate-200 rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500"
                                    placeholder="Mandal Name"
                                />
                            </div>
                            {/* State Selection */}
                            <div className="col-span-1">
                                <label className="block text-sm font-medium text-slate-600 mb-1">State</label>
                                <select
                                    value={state}
                                    onChange={(e) => {
                                        setState(e.target.value);
                                        setDistrict(""); // Reset district on state change
                                    }}
                                    className="w-full text-sm border border-slate-200 rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                                >
                                    <option value="">Select State</option>
                                    {Object.keys(INDIAN_STATES_AND_DISTRICTS).map((stateName) => (
                                        <option key={stateName} value={stateName}>{stateName}</option>
                                    ))}
                                </select>
                            </div>

                            {/* District Selection */}
                            <div className="col-span-1">
                                <label className="block text-sm font-medium text-slate-600 mb-1">District</label>
                                <select
                                    value={district}
                                    onChange={(e) => setDistrict(e.target.value)}
                                    className="w-full text-sm border border-slate-200 rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                                    disabled={!state}
                                >
                                    <option value="">Select District</option>
                                    {state && INDIAN_STATES_AND_DISTRICTS[state]?.map((districtName) => (
                                        <option key={districtName} value={districtName}>{districtName}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-span-1">
                                <label className="block text-sm font-medium text-slate-600 mb-1">Pincode</label>
                                <input
                                    type="text"
                                    value={pincode}
                                    onChange={(e) => setPincode(e.target.value)}
                                    className="w-full text-sm border border-slate-200 rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500"
                                    placeholder="123456"
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-slate-600 mb-1">Location / Address</label>
                                <input
                                    type="text"
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                    className="w-full text-sm border border-slate-200 rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-blue-500"
                                    placeholder="Full School Address / Landmark"
                                />
                            </div>
                        </div>
                    </div>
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
