import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { ArrowLeft, Clock, User } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/Card';

export default function Player() {
    const { id } = useParams();
    const navigate = useNavigate();

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <Button variant="ghost" className="pl-0 hover:bg-transparent" onClick={() => navigate(-1)}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Lessons
            </Button>

            <div className="aspect-video bg-black rounded-lg overflow-hidden shadow-lg flex items-center justify-center relative">
                <p className="text-white/50">Video Player Placeholder (ID: {id})</p>
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-16 h-16 border-4 border-white/30 rounded-full flex items-center justify-center">
                        <div className="w-0 h-0 border-t-8 border-t-transparent border-l-[16px] border-l-white border-b-8 border-b-transparent ml-1"></div>
                    </div>
                </div>
            </div>

            <div>
                <h1 className="text-2xl font-bold text-slate-900">Trigonometry Introduction</h1>
                <div className="flex items-center gap-4 text-sm text-slate-500 mt-2">
                    <span className="flex items-center gap-1"><User className="h-4 w-4" /> Amit Kumar</span>
                    <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> 45 mins</span>
                    <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-700">Mathematics</span>
                    <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-700">Class 10</span>
                </div>
            </div>

            <Card>
                <CardContent className="p-6">
                    <h3 className="font-semibold mb-2">Lesson Description</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                        In this session, we cover the basic concepts of Trigonometry, including Sine, Cosine, and Tangent ratios.
                        We will solve basic problems and understand the application of right-angled triangles.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
