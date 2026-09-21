'use server';

import { createClient } from "@/lib/supabase/server";

export async function logStudySession(activityType: string, durationSeconds: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Unauthorized' };
  }

  const { data, error } = await supabase
    .from('study_sessions')
    .insert({
      user_id: user.id,
      activity_type: activityType,
      duration_seconds: durationSeconds,
      ended_at: new Date().toISOString()
    })
    .select()
    .single();

  if (error) {
    console.error('Error logging study session:', error);
    return { error: error.message };
  }

  return { session: data };
}

export async function getAnalyticsDashboardData() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Unauthorized' };
  }

  // 1. Total Study Time
  const { data: sessions, error: sessionsError } = await supabase
    .from('study_sessions')
    .select('started_at, duration_seconds, activity_type')
    .eq('user_id', user.id)
    .order('started_at', { ascending: false });

  if (sessionsError) {
    return { error: sessionsError.message || 'Failed to fetch study sessions' };
  }

  const allSessions = sessions || [];
  const totalSeconds = allSessions.reduce((acc, curr) => acc + (curr.duration_seconds || 0), 0);
  const totalHours = (totalSeconds / 3600).toFixed(1);

  // 2. Quiz Avg Score
  const { data: quizAttempts, error: quizError } = await supabase
    .from('quiz_attempts')
    .select('score, total_questions')
    .eq('user_id', user.id);

  let avgQuizScore = 0;
  if (quizAttempts && quizAttempts.length > 0) {
    let totalScore = 0;
    let totalMax = 0;
    for (const attempt of quizAttempts) {
      totalScore += attempt.score;
      totalMax += attempt.total_questions;
    }
    if (totalMax > 0) {
      avgQuizScore = Math.round((totalScore / totalMax) * 100);
    }
  }

  // 3. Current Streak
  let currentStreak = 0;
  if (allSessions.length > 0) {
    // Get unique dates (YYYY-MM-DD) in local user timezone ideally, but we'll use UTC for simplicity here
    const dates = new Set<string>();
    for (const s of allSessions) {
      dates.add(new Date(s.started_at).toISOString().split('T')[0]);
    }
    
    const sortedDates = Array.from(dates).sort((a, b) => b.localeCompare(a)); // desc
    
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    let checkDate = new Date(today);
    let checkingDateStr = checkDate.toISOString().split('T')[0];
    
    // If today is not in dates, check if yesterday is. If neither, streak is 0.
    if (dates.has(todayStr)) {
      currentStreak = 1;
      checkDate.setDate(checkDate.getDate() - 1);
      checkingDateStr = checkDate.toISOString().split('T')[0];
    } else {
      checkDate.setDate(checkDate.getDate() - 1);
      checkingDateStr = checkDate.toISOString().split('T')[0];
      if (dates.has(checkingDateStr)) {
        currentStreak = 1;
        checkDate.setDate(checkDate.getDate() - 1);
        checkingDateStr = checkDate.toISOString().split('T')[0];
      }
    }

    while (currentStreak > 0) {
      if (dates.has(checkingDateStr)) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
        checkingDateStr = checkDate.toISOString().split('T')[0];
      } else {
        break;
      }
    }
  }

  // 4. Documents Read (using "ready" status)
  const { count: docsCount, error: docsError } = await supabase
    .from('documents')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('status', 'ready');

  // 5. Study Hours Chart (Last 30 Days)
  const last30DaysData = Array(30).fill(0);
  const now = new Date();
  
  for (const s of allSessions) {
    const sessionDate = new Date(s.started_at);
    const diffTime = Math.abs(now.getTime() - sessionDate.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) {
      // index 29 is today, index 0 is 30 days ago
      const index = 29 - diffDays;
      if (index >= 0 && index < 30) {
        last30DaysData[index] += (s.duration_seconds || 0) / 3600; // stored as hours
      }
    }
  }
  
  // Normalize chart data for UI (percentages of max)
  const maxHours = Math.max(...last30DaysData, 1); // prevent division by zero
  const studyHoursChart = last30DaysData.map(val => ({
    hours: val,
    percentage: Math.round((val / maxHours) * 100)
  }));

  // 6. Activity Breakdown
  const activityTotals: Record<string, number> = {};
  for (const s of allSessions) {
    if (s.activity_type && s.duration_seconds) {
      activityTotals[s.activity_type] = (activityTotals[s.activity_type] || 0) + s.duration_seconds;
    }
  }
  
  const colors: Record<string, string> = {
    'quiz': 'bg-orange-400',
    'flashcards': 'bg-blue-400',
    'notes': 'bg-green-400',
    'default': 'bg-purple-400'
  };

  const activityBreakdown = Object.entries(activityTotals)
    .sort((a, b) => b[1] - a[1]) // sort by duration desc
    .map(([type, seconds]) => {
      // capitalize first letter
      const name = type.charAt(0).toUpperCase() + type.slice(1);
      const percent = totalSeconds > 0 ? Math.round((seconds / totalSeconds) * 100) : 0;
      const color = colors[type] || colors['default'];
      return { name, percent, color };
    });

  return {
    totalStudyTime: `${totalHours}h`,
    quizAvgScore: `${avgQuizScore}%`,
    currentStreak,
    documentsRead: docsCount || 0,
    studyHoursChart,
    activityBreakdown
  };
}
