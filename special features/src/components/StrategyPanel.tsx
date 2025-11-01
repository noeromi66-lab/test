import { Zap, Target, TrendingUp, BarChart3 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface StrategyPanelProps {
  strategyType: 'SCALPER' | 'INTRADAY_BREAKOUT' | 'INTRADAY_REVERSAL' | 'INTRADAY_CONTINUATION';
  confidence: number;
  timeframes: string[];
  enabled: boolean;
  indicatorCount?: number;
  isActive?: boolean;
}

export const StrategyPanel = ({ strategyType, confidence, timeframes, enabled, indicatorCount, isActive }: StrategyPanelProps) => {
  const strategyConfig = {
    SCALPER: {
      icon: Zap,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500/30',
      title: 'SCALPER',
      description: 'Fast M1/M5/M15 entries'
    },
    INTRADAY_BREAKOUT: {
      icon: Target,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30',
      title: 'BREAKOUT',
      description: 'Key level breaks'
    },
    INTRADAY_REVERSAL: {
      icon: TrendingUp,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/30',
      title: 'REVERSAL',
      description: 'Trend reversals'
    },
    INTRADAY_CONTINUATION: {
      icon: BarChart3,
      color: 'text-green-400',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/30',
      title: 'CONTINUATION',
      description: 'Trend follow-through'
    }
  };

  const config = strategyConfig[strategyType];
  const Icon = config.icon;

  // Add smooth static orange glow for Breakout, Reversal, and Continuation when active
  const getGlowClass = () => {
    if (!isActive) return '';
    
    if (strategyType === 'INTRADAY_BREAKOUT' || 
        strategyType === 'INTRADAY_REVERSAL' || 
        strategyType === 'INTRADAY_CONTINUATION') {
      return 'ring-4 ring-orange-500/70 shadow-2xl shadow-orange-500/40 transition-all duration-500';
    }
    
    return '';
  };

  return (
    <Card className={`p-3 sm:p-4 relative transition-all ${
      enabled ? config.bgColor + ' border-2 ' + config.borderColor : 'opacity-50'
    } ${
      isActive ? 'border-b-4 border-b-yellow-400' : ''
    } ${getGlowClass()}`}>
      {/* Top-right indicator badge */}
      {indicatorCount !== undefined && indicatorCount > 0 && (
        <Badge 
          variant="outline" 
          className="absolute top-2 right-2 text-xs bg-primary/20 border-primary"
        >
          {indicatorCount} indicators
        </Badge>
      )}
      
      <div className="flex items-start justify-between mb-2 sm:mb-3">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${config.color} flex-shrink-0`} />
          <div className="min-w-0 flex-1">
            <h4 className="font-semibold text-sm sm:text-base truncate">{config.title}</h4>
            <p className="text-xs text-muted-foreground truncate">{config.description}</p>
          </div>
        </div>
        
        {enabled && (
          <Badge variant="default" className={`${confidence >= 80 ? 'bg-green-500' : 'bg-amber-500'} text-xs flex-shrink-0 ml-2`}>
            {confidence}%
          </Badge>
        )}
      </div>

      <div className="flex gap-1 flex-wrap">
        {timeframes.map(tf => (
          <Badge key={tf} variant="outline" className="text-xs">
            {tf}
          </Badge>
        ))}
      </div>

      {!enabled && (
        <p className="text-xs text-muted-foreground mt-2">
          Waiting for setup conditions
        </p>
      )}
    </Card>
  );
};
