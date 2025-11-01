import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Target, TrendingUp, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { getCETSessionWindows } from "@/utils/cetTime";

interface KillzoneStatus {
  active: boolean;
  session: 'LONDON' | 'NYC' | null;
  timeRemaining: string;
  nextKillzone: string;
}

export const KillzoneStrategyPanel = () => {
  const [killzoneStatus, setKillzoneStatus] = useState<KillzoneStatus>({
    active: false,
    session: null,
    timeRemaining: '',
    nextKillzone: ''
  });

  useEffect(() => {
    const updateKillzoneStatus = () => {
      const windows = getCETSessionWindows();
      
      if (windows.isWeekend) {
        setKillzoneStatus({
          active: false,
          session: null,
          timeRemaining: '',
          nextKillzone: 'Markets closed - Next session Monday 07:00 CET'
        });
        return;
      }

      const now = new Date();
      const cetTime = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
      const cetHour = cetTime.getHours();
      const cetMinute = cetTime.getMinutes();

      let active = false;
      let session: 'LONDON' | 'NYC' | null = null;
      let timeRemaining = '';
      let nextKillzone = '';

      if (windows.londonKillzone) {
        active = true;
        session = 'LONDON';
        const endMinutes = (11 * 60) - (cetHour * 60 + cetMinute);
        timeRemaining = `${Math.floor(endMinutes / 60)}h ${endMinutes % 60}m`;
        nextKillzone = 'NYC at 14:00 CET';
      } else if (windows.nycKillzone) {
        active = true;
        session = 'NYC';
        const endMinutes = (17 * 60) - (cetHour * 60 + cetMinute);
        timeRemaining = `${Math.floor(endMinutes / 60)}h ${endMinutes % 60}m`;
        nextKillzone = 'London at 07:00 CET tomorrow';
      } else if (cetHour < 7) {
        const minutesToLondon = (7 * 60) - (cetHour * 60 + cetMinute);
        nextKillzone = `London in ${Math.floor(minutesToLondon / 60)}h ${minutesToLondon % 60}m`;
      } else if (cetHour >= 11 && cetHour < 14) {
        const minutesToNY = (14 * 60) - (cetHour * 60 + cetMinute);
        nextKillzone = `NYC in ${Math.floor(minutesToNY / 60)}h ${minutesToNY % 60}m`;
      } else {
        nextKillzone = 'London at 07:00 CET tomorrow';
      }

      setKillzoneStatus({ active, session, timeRemaining, nextKillzone });
    };

    updateKillzoneStatus();
    const interval = setInterval(updateKillzoneStatus, 60000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-4">
      <Card className="border-primary/20 bg-gradient-to-br from-background to-primary/5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Zap className="h-6 w-6 text-primary" />
                Killzone Strategy
              </CardTitle>
              <CardDescription>
                ICT-based liquidity sweep detection with structure breaks
              </CardDescription>
            </div>
            {killzoneStatus.active ? (
              <Badge variant="default" className="animate-pulse">
                <Clock className="mr-1 h-3 w-3" />
                {killzoneStatus.session} ACTIVE
              </Badge>
            ) : (
              <Badge variant="secondary">
                <Clock className="mr-1 h-3 w-3" />
                Waiting
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-card/50 border">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Current Status</span>
              </div>
              <p className="text-2xl font-bold">
                {killzoneStatus.active ? killzoneStatus.session : 'Inactive'}
              </p>
              {killzoneStatus.active && (
                <p className="text-sm text-muted-foreground mt-1">
                  {killzoneStatus.timeRemaining} remaining
                </p>
              )}
            </div>

            <div className="p-4 rounded-lg bg-card/50 border">
              <div className="flex items-center gap-2 mb-2">
                <Target className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Next Killzone</span>
              </div>
              <p className="text-lg font-semibold">{killzoneStatus.nextKillzone}</p>
            </div>

            <div className="p-4 rounded-lg bg-card/50 border">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Strategy Focus</span>
              </div>
              <p className="text-sm">
                {killzoneStatus.active 
                  ? killzoneStatus.session === 'LONDON' 
                    ? 'EUR/USD, GBP/USD, XAU/USD' 
                    : 'NAS100, US30, XAU/USD'
                  : 'Waiting for session'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Target className="h-4 w-4" />
              ICT Methodology Checklist
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary" />
                <span>Liquidity Sweep</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary" />
                <span>BoS / CHOCH</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary" />
                <span>FVG / Order Block</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary" />
                <span>In Killzone</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary" />
                <span>Min 1:2 R:R</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary" />
                <span>No Major News</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Requires 2+ criteria for setup validation • Premium setups require 4+ conditions
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
