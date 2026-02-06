import React from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button } from './ui/Button';

export default function CalendarWidget({ onDateSelect }) {
    const today = new Date();
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const currentMonth = today.toLocaleString('default', { month: 'long' });

    // Generate simple calendar grid for current month (mock)
    const dates = Array.from({ length: 35 }, (_, i) => {
        const d = i - 2; // Offset to start before the 1st
        return d > 0 && d <= 31 ? d : null;
    });

    return (
        <div className="border rounded-lg bg-white overflow-hidden shadow-sm">
            <div className="p-4 flex items-center justify-between border-b">
                <h3 className="font-semibold text-slate-700">{currentMonth} {today.getFullYear()}</h3>
                <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8"><ChevronLeft className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8"><ChevronRight className="h-4 w-4" /></Button>
                </div>
            </div>

            <div className="grid grid-cols-7 text-center text-xs font-medium text-slate-500 bg-slate-50 py-2 border-b">
                {days.map(d => <div key={d}>{d[0]}</div>)}
            </div>

            <div className="grid grid-cols-7 text-sm">
                {dates.map((date, i) => (
                    <div
                        key={i}
                        onClick={() => date && onDateSelect(date)}
                        className={`
                            h-10 flex items-center justify-center cursor-pointer hover:bg-slate-50 relative group transition-colors
                            ${date === today.getDate() ? 'bg-blue-50 font-bold text-blue-600' : ''}
                            ${!date ? 'bg-slate-50/50' : ''}
                        `}
                    >
                        {date}
                        {date && (date === today.getDate() || date === today.getDate() + 1) && (
                            <div className="absolute bottom-1 w-1 h-1 rounded-full bg-blue-400"></div>
                        )}
                        {date && (
                            <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 flex items-center justify-center">
                                <Plus className="h-3 w-3 text-blue-600" />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
