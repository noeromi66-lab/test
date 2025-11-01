import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, TrendingUp, AlertCircle, CheckCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface ScannerActivity {
  id: string;
  pair_symbol: string;
  current_stage: string;
  progress_percent: number;
  active_checks: unknown;
  last_message: string;
  predetermination_score: number;
  updated_at: string;
}

interface LiveScannerPanelProps {
  userId: string;
}

const STAGE_CONFIG = {
  ANALYZING: {
    color: "border-yellow-400 bg-yellow-400/5",
    glow: "shadow-[0_0_15px_rgba(250,204,21,0.5)]",
    icon: Activity,
    label: "Analyzing",
    badgeVariant: "outline" as const,
  },
  BREAKOUT_DETECTED: {
    color: "border-blue-400 bg-blue-400/5",
    glow: "shadow-[0_0_15px_rgba(96,165,250,0.4)]",
    icon: TrendingUp,
    label: "Breakout Detected",
    badgeVariant: "secondary" as const,
  },
  REVERSAL_PENDING: {
    color: "border-purple-400 bg-purple-400/5",
    glow: "shadow-[0_0_15px_rgba(192,132,252,0.4)]",
    icon: AlertCircle,
    label: "Reversal Pending",
    badgeVariant: "secondary" as const,
  },
  CONTINUATION_READY: {
    color: "border-green-400 bg-green-400/5",
    glow: "shadow-[0_0_15px_rgba(74,222,128,0.5)] animate-pulse",
    icon: CheckCircle,
    label: "Trade Ready",
    badgeVariant: "default" as const,
  },
};

export function LiveScannerPanel({ userId }: LiveScannerPanelProps) {
  const [activities, setActivities] = useState<ScannerActivity[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch scanner activities
  const fetchActivities = async () => {
    const { data, error } = await supabase
      .from("scanner_activity")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .limit(5);

    if (!error && data) {
      setActivities(data);
    }
    setLoading(false);
  };

  // Initial load and 5-second refresh
  useEffect(() => {
    fetchActivities();
    const interval = setInterval(fetchActivities, 5000);
    return () => clearInterval(interval);
  }, [userId]);

  // Real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel("scanner-activity-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "scanner_activity",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT" || payload.eventType === "UPDATE") {
            setActivities((prev) => {
              const newActivity = payload.new as ScannerActivity;
              const exists = prev.find((a) => a.id === newActivity.id);
              if (exists) {
                return prev.map((a) => (a.id === newActivity.id ? newActivity : a));
              }
              return [newActivity, ...prev].slice(0, 5);
            });
          } else if (payload.eventType === "DELETE") {
            setActivities((prev) => prev.filter((a) => a.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <Card className="border-accent/20 bg-accent/5">
        <CardContent className="p-4 text-center">
          <Activity className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            No active scanner activity. Enable live trading to start.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {activities.map((activity) => {
        const config = STAGE_CONFIG[activity.current_stage as keyof typeof STAGE_CONFIG] || STAGE_CONFIG.ANALYZING;
        const Icon = config.icon;
        const isHighScore = activity.predetermination_score >= 70;

        return (
          <Card
            key={activity.id}
            className={`border-2 transition-all duration-300 hover:scale-[1.02] ${config.color} ${config.glow}`}
          >
            <CardContent className="p-4 space-y-3">
              {/* Header with pair and stage */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Icon className="h-5 w-5 text-primary" />
                  <div>
                    <h4 className="font-semibold text-base">{activity.pair_symbol}</h4>
                    <Badge variant={config.badgeVariant} className="mt-1 text-xs">
                      {config.label}
                    </Badge>
                  </div>
                </div>
                
                {/* Predetermination Score */}
                <div className="text-right">
                  <div
                    className={`text-2xl font-bold tabular-nums ${
                      isHighScore
                        ? "bg-gradient-to-r from-yellow-400 to-amber-500 bg-clip-text text-transparent"
                        : "text-muted-foreground"
                    }`}
                  >
                    {activity.predetermination_score}
                    <span className="text-sm font-normal text-muted-foreground">/100</span>
                  </div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Confidence</p>
                </div>
              </div>

              {/* Last Message */}
              <p className="text-sm font-medium leading-relaxed">{activity.last_message}</p>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Progress</span>
                  <span>{activity.progress_percent}%</span>
                </div>
                <div className="relative h-2 bg-accent/20 rounded-full overflow-hidden">
                  <div
                    className="absolute h-full bg-gradient-to-r from-yellow-400 to-amber-500 transition-all duration-1000 ease-out"
                    style={{ width: `${activity.progress_percent}%` }}
                  />
                </div>
              </div>

              {/* Active Checks */}
              {Array.isArray(activity.active_checks) && activity.active_checks.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {(activity.active_checks as string[]).map((check, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs border-accent/30">
                      {check}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
