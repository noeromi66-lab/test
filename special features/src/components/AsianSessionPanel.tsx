import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, TrendingUp, TrendingDown, Activity, Target, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface AsianRange {
  pair_symbol: string;
  asian_high: number;
  asian_low: number;
  asian_mid: number;
  range_size: number;
  trade_date: string;
}

interface SessionInfo {
  session: 'ASIAN' | 'LONDON' | 'OUTSIDE';
  phase: string;
  message: string;
}

export default function AsianSessionPanel() {
  const [ranges, setRanges] = useState<AsianRange[]>([]);
  const [sessionInfo, setSessionInfo] = useState<SessionInfo>({ session: 'OUTSIDE', phase: 'IDLE', message: 'Calculating...' });
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    loadRanges();
    updateSessionInfo();
    
    const interval = setInterval(() => {
      updateSessionInfo();
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const loadRanges = async () => {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('asian_session_ranges')
      .select('*')
      .eq('trade_date', today)
      .order('pair_symbol');

    if (data && !error) {
      setRanges(data);
    }
  };

  const updateSessionInfo = () => {
    const now = new Date();
    const hour = now.getUTCHours();
    
    let session: SessionInfo;
    
    if (hour >= 0 && hour < 8) {
      session = {
        session: 'ASIAN',
        phase: 'DATA_COLLECTION',
        message: 'Collecting Asian range data'
      };
      
      const nextHour = 8;
      const minutesUntil = (nextHour - hour) * 60 - now.getUTCMinutes();
      setCountdown(`${Math.floor(minutesUntil / 60)}h ${minutesUntil % 60}m until London session`);
    } else if (hour >= 8 && hour < 10) {
      session = {
        session: 'LONDON',
        phase: 'SWEEP_DETECTION',
        message: 'Scanning for liquidity sweeps'
      };
      
      const minutesRemaining = (10 - hour - 1) * 60 + (60 - now.getUTCMinutes());
      setCountdown(`${Math.floor(minutesRemaining / 60)}h ${minutesRemaining % 60}m remaining`);
    } else {
      session = {
        session: 'OUTSIDE',
        phase: 'IDLE',
        message: 'Outside trading hours'
      };
      
      const hoursUntil = hour < 24 ? 24 - hour : 0;
      setCountdown(`${hoursUntil}h until Asian session`);
    }
    
    setSessionInfo(session);
  };

  const getSessionColor = () => {
    switch (sessionInfo.session) {
      case 'ASIAN': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'LONDON': return 'bg-green-500/20 text-green-300 border-green-500/30';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  return (
    <div className="space-y-6">
      {/* Session Status Card */}
      <Card className="border-border/50 bg-card/50 backdrop-blur">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Activity className="h-5 w-5 text-primary" />
            Asian Session Strategy
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Current Phase</p>
                <p className="text-xs text-muted-foreground">{sessionInfo.message}</p>
              </div>
            </div>
            <Badge className={`${getSessionColor()} px-4 py-1`}>
              {sessionInfo.session}
            </Badge>
          </div>
          
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
            <span className="text-sm text-muted-foreground">Next Phase</span>
            <span className="text-sm font-mono text-primary">{countdown}</span>
          </div>
        </CardContent>
      </Card>

      {/* Asian Ranges Table */}
      <Card className="border-border/50 bg-card/50 backdrop-blur">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Target className="h-5 w-5 text-primary" />
            Asian Session Ranges
            <Badge variant="outline" className="ml-auto">
              {ranges.length} pairs
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {ranges.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <AlertCircle className="h-12 w-12 text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground">No range data yet today</p>
              <p className="text-xs text-muted-foreground mt-1">
                Data will be collected during Asian session (00:00-08:00 UTC)
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {ranges.map((range) => (
                <div
                  key={range.pair_symbol}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    <span className="font-mono font-semibold">{range.pair_symbol}</span>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-6 text-right">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">High</p>
                      <div className="flex items-center gap-1 justify-end">
                        <TrendingUp className="h-3 w-3 text-green-400" />
                        <span className="text-sm font-mono text-green-400">
                          {range.asian_high.toFixed(5)}
                        </span>
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Mid</p>
                      <span className="text-sm font-mono text-primary">
                        {range.asian_mid.toFixed(5)}
                      </span>
                    </div>
                    
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Low</p>
                      <div className="flex items-center gap-1 justify-end">
                        <TrendingDown className="h-3 w-3 text-red-400" />
                        <span className="text-sm font-mono text-red-400">
                          {range.asian_low.toFixed(5)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="ml-6 text-right">
                    <p className="text-xs text-muted-foreground mb-1">Range</p>
                    <Badge variant="outline" className="font-mono">
                      {range.range_size.toFixed(5)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Banner */}
      <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-primary mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-primary mb-1">Strategy Overview</p>
            <p className="text-muted-foreground">
              This module monitors Asian session ranges (00:00-08:00 UTC) and detects liquidity 
              sweeps during London session (08:00-10:00 UTC). Trades are validated with AI and 
              rated on a 5-6 star system with higher timeframe confluence.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
