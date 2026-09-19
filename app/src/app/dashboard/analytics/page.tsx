'use client';

import { useState } from 'react';
import { SketchDivider } from "@/components/ui/sketch-divider";
import { NotebookSelect } from "@/components/ui/notebook-select";
import { Clock, CheckCircle2, TrendingUp, BookOpen } from "lucide-react";

export default function AnalyticsPage() {
  const [timeframe, setTimeframe] = useState('month');

  const timeframeOptions = [
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'last_month', label: 'Last Month' },
    { value: 'all', label: 'All Time' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold font-sans">Study Analytics</h1>
        <p className="text-muted-foreground mt-1">Track your progress and learning habits over time.</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: "Total Study Time", value: "42h", icon: Clock, color: "text-blue-500", bg: "bg-blue-100" },
          { label: "Quiz Avg. Score", value: "84%", icon: CheckCircle2, color: "text-green-500", bg: "bg-green-100" },
          { label: "Current Streak", value: "14 Days", icon: TrendingUp, color: "text-amber-500", bg: "bg-amber-100" },
          { label: "Documents Read", value: "28", icon: BookOpen, color: "text-purple-500", bg: "bg-purple-100" },
        ].map((stat, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-5 shadow-sm flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <SketchDivider />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Placeholder for Study Hours Chart */}
        <div className="col-span-1 md:col-span-2 bg-card border border-border rounded-2xl p-6 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-center mb-8 gap-4">
            <h2 className="text-xl font-bold">Study Hours (Last 30 Days)</h2>
            <div className="w-40">
              <NotebookSelect
                value={timeframe}
                onChange={setTimeframe}
                options={timeframeOptions}
                buttonClassName="py-1.5 text-xs rounded-lg"
              />
            </div>
          </div>
          
          <div className="h-64 flex items-end justify-between gap-2 border-b border-border/50 pb-2 px-2">
            {/* Mockup data */}
            {[20, 45, 80, 30, 60, 90, 40, 25, 75, 55, 85, 35, 65, 95, 50, 15, 70, 40, 80, 60, 30, 85, 45, 95, 20, 60, 40, 75, 50, 85].map((val, i) => (
              <div 
                key={i} 
                className="w-full bg-primary/40 hover:bg-primary transition-colors rounded-t-sm relative group cursor-pointer" 
                style={{ height: `${val}%` }} 
              >
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                  {Math.round(val / 20) || 1} hrs
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-muted-foreground font-medium px-2">
            <span>Day 1</span>
            <span>Day 15</span>
            <span>Day 30</span>
          </div>
        </div>

        {/* Top Subjects */}
        <div className="col-span-1 bg-card border border-border rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold mb-6">Top Subjects</h2>
          <div className="space-y-6">
            {[
              { name: "Neuroscience", percent: 45, color: "bg-blue-400" },
              { name: "History", percent: 30, color: "bg-orange-400" },
              { name: "Spanish", percent: 15, color: "bg-green-400" },
              { name: "Other", percent: 10, color: "bg-gray-400" },
            ].map((subject, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">{subject.name}</span>
                  <span className="text-muted-foreground">{subject.percent}%</span>
                </div>
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <div className={`h-full ${subject.color} rounded-full`} style={{ width: `${subject.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
