import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, TrendingUp, AlertCircle, CheckCircle } from "lucide-react";

interface SubStrategyPanelProps {
  name: string;
  active: boolean;
  status?: 'bullish' | 'bearish' | 'neutral';
  lastSMS?: string;
  pendingMSS?: number;
  awaitingChoCH?: boolean;
  pendingStructures?: number;
  retestStatus?: 'waiting' | 'confirmed' | 'none';
}

export const SubStrategyPanel = ({
  name,
  active,
  status,
  lastSMS,
  pendingMSS = 0,
  awaitingChoCH = false,
  pendingStructures = 0,
  retestStatus = 'none'
}: SubStrategyPanelProps) => {
  const getStatusColor = () => {
    if (!active) return 'text-muted-foreground';
    if (status === 'bullish') return 'text-green-500';
    if (status === 'bearish') return 'text-red-500';
    return 'text-yellow-500';
  };

  const getStatusIcon = () => {
    if (pendingMSS > 0 || awaitingChoCH) return <AlertCircle className="w-4 h-4 text-amber-500" />;
    if (retestStatus === 'confirmed') return <CheckCircle className="w-4 h-4 text-green-500" />;
    if (active) return <TrendingUp className={`w-4 h-4 ${getStatusColor()}`} />;
    return <Clock className="w-4 h-4 text-muted-foreground" />;
  };

  return (
    <Card className={`p-3 sm:p-4 transition-all ${active ? 'border-primary bg-primary/5' : 'opacity-60 border-muted'}`}>
      <div className="space-y-2 sm:space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {getStatusIcon()}
            <h3 className="font-semibold text-sm truncate">{name}</h3>
          </div>
          <Badge variant={active ? 'default' : 'secondary'} className="text-xs flex-shrink-0 ml-2">
            {active ? 'ACTIVE' : 'INACTIVE'}
          </Badge>
        </div>

        {/* Status Info */}
        {active && (
          <div className="space-y-2 text-xs">
            {status && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status:</span>
                <span className={`font-medium ${getStatusColor()}`}>
                  {status.toUpperCase()}
                </span>
              </div>
            )}

            {lastSMS && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Last SMS:</span>
                <span className="font-mono">{lastSMS}</span>
              </div>
            )}

            {pendingMSS > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Pending MSS:</span>
                <Badge variant="outline" className="text-amber-500 border-amber-500">
                  {pendingMSS}
                </Badge>
              </div>
            )}

            {awaitingChoCH && (
              <div className="p-2 bg-amber-500/10 border border-amber-500/30 rounded">
                <p className="text-xs text-amber-400">
                  ⏳ Awaiting ChoCH confirmation
                </p>
              </div>
            )}

            {pendingStructures > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Pending Structures:</span>
                <Badge variant="outline" className="text-blue-500 border-blue-500">
                  {pendingStructures}
                </Badge>
              </div>
            )}

            {retestStatus === 'waiting' && (
              <div className="p-2 bg-blue-500/10 border border-blue-500/30 rounded">
                <p className="text-xs text-blue-400">
                  🎯 Awaiting Retest
                </p>
              </div>
            )}

            {retestStatus === 'confirmed' && (
              <div className="p-2 bg-green-500/10 border border-green-500/30 rounded">
                <p className="text-xs text-green-400">
                  ✅ Retest Confirmed - Trade Sent
                </p>
              </div>
            )}
          </div>
        )}

        {!active && (
          <p className="text-xs text-muted-foreground">
            Strategy inactive - No monitoring
          </p>
        )}
      </div>
    </Card>
  );
};