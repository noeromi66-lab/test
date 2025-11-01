import { Card } from "@/components/ui/card";
import { Clock } from "lucide-react";
import { useEffect, useState } from "react";

export const SessionTimeline = () => {
  const [currentHourCET, setCurrentHourCET] = useState(() => {
    const now = new Date();
    return parseInt(new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Paris', hour: 'numeric', hour12: false }).format(now));
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setCurrentHourCET(parseInt(new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Paris', hour: 'numeric', hour12: false }).format(now)));
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  const getActiveSession = () => {
    if (currentHourCET >= 5 && currentHourCET < 7) return 'Asian Session (05:00-07:00 CET)';
    if (currentHourCET >= 7 && currentHourCET < 11) return 'London Killzone (07:00-11:00 CET)';
    if (currentHourCET >= 14 && currentHourCET < 17) return 'NYC Killzone (14:00-17:00 CET)';
    if (currentHourCET >= 0 && currentHourCET < 7) return 'Asian (00:00-07:00 CET)';
    if (currentHourCET >= 7 && currentHourCET < 17) return 'London (07:00-17:00 CET)';
    return 'New York (17:00-00:00 CET)';
  };

  const currentPosition = (currentHourCET / 24) * 100;

  return (
    <Card className="p-4">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">24h Session Timeline CET</h3>
          </div>
          <div className="text-sm font-mono text-muted-foreground">
            {currentHourCET.toString().padStart(2, '0')}:00 CET
          </div>
        </div>

        {/* Active Session */}
        <div className="p-2 bg-primary/10 border border-primary/30 rounded-lg text-center">
          <p className="text-sm font-medium text-primary">{getActiveSession()}</p>
        </div>

        {/* Timeline */}
        <div className="relative h-16 bg-muted/50 rounded-lg overflow-hidden border border-border">
          {/* Asian Session 00:00-09:00 */}
          <div
            className="absolute top-0 h-full bg-yellow-500/20 border-r border-yellow-500/50"
            style={{ left: '0%', width: '37.5%' }}
          >
            <div className="flex items-center justify-center h-full">
              <span className="text-xs font-medium text-yellow-600">Asian</span>
            </div>
          </div>

          {/* London Session 07:00-17:00 */}
          <div
            className="absolute top-0 h-full bg-blue-500/20 border-r border-blue-500/50"
            style={{ left: '29.17%', width: '41.67%' }}
          >
            <div className="flex items-center justify-center h-full">
              <span className="text-xs font-medium text-blue-600">London</span>
            </div>
          </div>

          {/* NYC Session 13:00-00:00 */}
          <div
            className="absolute top-0 h-full bg-red-500/20"
            style={{ left: '54.17%', width: '45.83%' }}
          >
            <div className="flex items-center justify-center h-full">
              <span className="text-xs font-medium text-red-600">NYC</span>
            </div>
          </div>

          {/* Killzone Highlights */}
          <div
            className="absolute top-0 h-full bg-green-500/30 border-x-2 border-green-500"
            style={{ left: '29.17%', width: '12.5%' }}
            title="London Killzone (07:00-10:00 GMT)"
          />
          <div
            className="absolute top-0 h-full bg-green-500/30 border-x-2 border-green-500"
            style={{ left: '54.17%', width: '12.5%' }}
            title="NYC Killzone (13:00-16:00 GMT)"
          />

          {/* Current Time Marker */}
          <div
            className="absolute top-0 h-full w-1 bg-primary shadow-lg z-10"
            style={{ left: `${currentPosition}%` }}
          >
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-primary rounded-full animate-pulse" />
          </div>
        </div>

        {/* Legend */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-yellow-500/40 rounded" />
            <span className="text-muted-foreground">Asian (00:00-09:00)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500/40 rounded" />
            <span className="text-muted-foreground">London (07:00-17:00)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500/40 rounded" />
            <span className="text-muted-foreground">NYC (13:00-00:00)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500/40 rounded border-2 border-green-500" />
            <span className="text-muted-foreground">Killzones</span>
          </div>
        </div>
      </div>
    </Card>
  );
};