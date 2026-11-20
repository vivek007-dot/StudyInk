import { getAnalyticsDashboardData } from "@/app/actions/analytics";
import { AnalyticsClient } from "./analytics-client";

export default async function AnalyticsPage() {
  const data = await getAnalyticsDashboardData();

  if (data.error) {
    return (
      <div className="p-8 text-center text-destructive">
        <h2 className="text-xl font-bold mb-2">Error Loading Analytics</h2>
        <p className="font-mono text-sm">{data.error}</p>
        <p className="mt-4 text-sm text-muted-foreground">If this says &ldquo;relation does not exist&rdquo;, please ensure you have run the supabase-analytics.sql script in your Supabase SQL Editor.</p>
      </div>
    );
  }

  const analytics = {
    totalStudyTime: data.totalStudyTime!,
    quizAvgScore: data.quizAvgScore!,
    currentStreak: data.currentStreak!,
    documentsRead: data.documentsRead!,
    studyHoursChart: data.studyHoursChart!,
    activityBreakdown: data.activityBreakdown!
  };

  return <AnalyticsClient analytics={analytics} />;
}
