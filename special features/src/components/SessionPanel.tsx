import { Clock, TrendingUp, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface SessionPanelProps {
  session: 'LONDON' | 'NEWYORK' | 'ASIAN';
  isActive: boolean;
  mssDetected?: boolean;
  direction?: 'BULLISH' | 'BEARISH';
  nextAction?: string;
}

export const SessionPanel = ({ session, isActive, mssDetected, direction, nextAction }: SessionPanelProps) => {
  const sessionTimes = {
    LONDON: '08:00-17:00 CET',
    NEWYORK: '14:00-23:00 CET',
    ASIAN: '00:00-09:00 CET'
  };

  return (
    <Card className={`p-3 sm:p-4 transition-all ${isActive ? 'border-primary bg-primary/5' : 'opacity-60'}`}>
      <div className="flex items-start justify-between mb-2 sm:mb-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-sm sm:text-base flex items-center gap-1 sm:gap-2 flex-wrap">
            {session}
            {isActive && <Badge variant="default" className="animate-pulse text-xs">LIVE</Badge>}
          </h3>
          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
            <Clock className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{sessionTimes[session]}</span>
          </p>
        </div>
        
        {mssDetected && (
          <Badge variant={direction === 'BULLISH' ? 'default' : 'destructive'} className="flex items-center gap-1 text-xs flex-shrink-0 ml-2">
            <TrendingUp className="w-3 h-3" />
            <span className="hidden sm:inline">MSS</span> {direction}
          </Badge>
        )}
      </div>

      {isActive && nextAction && (
        <div className="mt-2 sm:mt-3 p-2 bg-amber-500/10 border border-amber-500/30 rounded">
          <p className="text-xs flex items-start gap-2">
            <AlertTriangle className="w-3 h-3 sm:w-4 sm:h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <span className="text-amber-400 font-medium">{nextAction}</span>
          </p>
        </div>
      )}

      {!isActive && (
        <p className="text-xs text-muted-foreground mt-2">
          Session inactive - monitoring for MSS patterns
        </p>
      )}
    </Card>
  );
};
