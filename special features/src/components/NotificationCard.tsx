import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Target, TrendingUp, BarChart3, ExternalLink } from "lucide-react";

interface NotificationCardProps {
  type: 'BREAKOUT' | 'REVERSAL' | 'CONTINUATION';
  pair: string;
  timeframe: string;
  session: string;
  direction: 'BULLISH' | 'BEARISH';
  state: 'pending' | 'awaiting_retest' | 'ready' | 'sms_sent';
  primaryLevel: number;
  indicatorCount: number;
  timestamp: string;
  metadata?: any;
  onViewDetails: () => void;
}

interface ExtendedNotificationCardProps extends NotificationCardProps {
  strategyType?: string;
}

export const NotificationCard = ({
  type,
  pair,
  timeframe,
  session,
  direction,
  state,
  primaryLevel,
  indicatorCount,
  timestamp,
  strategyType,
  onViewDetails
}: ExtendedNotificationCardProps) => {
  const typeConfig = {
    BREAKOUT: { 
      icon: Target, 
      color: 'text-blue-400', 
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30',
      label: 'Liquidity Sweep' 
    },
    REVERSAL: { 
      icon: TrendingUp, 
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/30',
      label: 'MSS/CHOCH' 
    },
    CONTINUATION: { 
      icon: BarChart3, 
      color: 'text-green-400',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/30',
      label: 'OB/FVG Retest' 
    }
  };
  
  const config = typeConfig[type];
  const Icon = config.icon;
  const isActive = state !== 'sms_sent';
  
  return (
    <Card 
      className={`p-3 sm:p-4 cursor-pointer hover:bg-accent/50 transition-all ${
        config.bgColor
      } ${
        isActive ? 'border-l-4 border-l-yellow-400' : 'opacity-70'
      }`}
      onClick={onViewDetails}
    >
      {/* Top row: Type badge + Indicator count + Strategy Badge */}
      <div className="flex items-center justify-between mb-2 sm:mb-3">
        <div className="flex items-center gap-2 min-w-0 flex-1 flex-wrap">
          <Icon className={`w-4 h-4 ${config.color} flex-shrink-0`} />
          <Badge variant="outline" className="text-xs">
            {config.label}
          </Badge>
          {strategyType === 'SCALPER' && (
            <Badge variant="secondary" className="text-xs bg-blue-500/10 text-blue-400 border-blue-500/30">
              MANUAL
            </Badge>
          )}
        </div>
        <Badge variant="secondary" className="text-xs flex-shrink-0 ml-2">
          {indicatorCount} features
        </Badge>
      </div>
      
      {/* Main content */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-sm sm:text-base">{pair}</span>
          <Badge 
            variant={direction === 'BULLISH' ? 'default' : 'destructive'}
            className="text-xs"
          >
            {direction}
          </Badge>
        </div>
        
        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
          <div>TF: {timeframe}</div>
          <div>Session: {session}</div>
          <div>Level: {primaryLevel.toFixed(5)}</div>
          <div>State: {state.replace('_', ' ')}</div>
        </div>
        
        <div className="flex items-center justify-between text-xs pt-1">
          <span className="font-mono text-muted-foreground">{timestamp}</span>
          <ExternalLink className="w-3 h-3 flex-shrink-0" />
        </div>
      </div>
    </Card>
  );
};
