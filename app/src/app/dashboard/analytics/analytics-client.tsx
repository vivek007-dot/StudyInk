'use client';

import { useState } from 'react';
import { SketchDivider } from "@/components/ui/sketch-divider";
import { NotebookSelect } from "@/components/ui/notebook-select";
import { Clock, CheckCircle2, TrendingUp, BookOpen } from "lucide-react";

interface AnalyticsClientProps {
  analytics: {
    totalStudyTime: string;
    quizAvgScore: string;
    currentStreak: number;
    documentsRead: number;
    studyHoursChart: { hours: number; percentage: number }[];
    activityBreakdown: { name: string; percent: number; color: string }[];
  }
}

export function AnalyticsClient({ analytics }: AnalyticsClientProps) {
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
          { label: "Total Study Time", value: analytics.totalStudyTime, icon: Clock, color: "text-blue-500", bg: "bg-blue-100" },
          { label: "Quiz Avg. Score", value: analytics.quizAvgScore, icon: CheckCircle2, color: "text-green-500", bg: "bg-green-100" },
          { label: "Current Streak", value: `${analytics.currentStreak} Days`, icon: TrendingUp, color: "text-amber-500", bg: "bg-amber-100" },
          { label: "Documents Read", value: analytics.documentsRead.toString(), icon: BookOpen, color: "text-purple-500", bg: "bg-purple-100" },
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
            {analytics.studyHoursChart.length > 0 ? analytics.studyHoursChart.map((dayData, i) => (
              <div 
                key={i} 
                className="w-full bg-primary/40 hover:bg-primary transition-colors rounded-t-sm relative group cursor-pointer" 
                style={{ height: `${dayData.percentage}%` }} 
              >
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                  {dayData.hours.toFixed(1)} hrs
                </div>
              </div>
            )) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
                No study data for the last 30 days yet. Complete some quizzes or flashcards!
              </div>
            )}
          </div>
          <div className="flex justify-between mt-2 text-xs text-muted-foreground font-medium px-2">
            <span>Day 1</span>
            <span>Day 15</span>
            <span>Day 30</span>
          </div>
        </div>

        {/* Activity Breakdown */}
        <div className="col-span-1 bg-card border border-border rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold mb-6">Activity Breakdown</h2>
          <div className="space-y-6">
            {analytics.activityBreakdown.length > 0 ? analytics.activityBreakdown.map((activity, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">{activity.name}</span>
                  <span className="text-muted-foreground">{activity.percent}%</span>
                </div>
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <div className={`h-full ${activity.color} rounded-full`} style={{ width: `${activity.percent}%` }} />
                </div>
              </div>
            )) : (
              <div className="text-center text-sm text-muted-foreground mt-12">
                No activity recorded yet.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
