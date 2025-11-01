import { Target, TrendingUp, BarChart3 } from 'lucide-react';

interface AlertCardsData {
  breakout: { active: boolean; pairs: string[]; count: number };
  reversal: { active: boolean; pairs: string[]; count: number };
  continuation: { active: boolean; pairs: string[]; count: number };
}

interface PremiumAlertCardsProps {
  cards: AlertCardsData;
  breakoutCount?: number;
  reversalCount?: number;
  continuationCount?: number;
  breakoutActive?: boolean;
  reversalActive?: boolean;
  continuationActive?: boolean;
}

export function PremiumAlertCards({ 
  cards, 
  breakoutCount = 0, 
  reversalCount = 0, 
  continuationCount = 0,
  breakoutActive = false,
  reversalActive = false,
  continuationActive = false
}: PremiumAlertCardsProps) {
  const patterns = [
    {
      key: 'breakout' as const,
      title: 'BREAKOUT',
      subtitle: 'Key level breaks',
      timeframes: ['M15', 'M30', 'H1'],
      icon: Target,
      iconColor: 'text-blue-400'
    },
    {
      key: 'reversal' as const,
      title: 'REVERSAL',
      subtitle: 'Trend reversals',
      timeframes: ['M15', 'H1', 'H4'],
      icon: TrendingUp,
      iconColor: 'text-purple-400'
    },
    {
      key: 'continuation' as const,
      title: 'CONTINUATION',
      subtitle: 'Trend follow-through',
      timeframes: ['M30', 'H1', 'H4'],
      icon: BarChart3,
      iconColor: 'text-green-400'
    }
  ];

  const getPatternData = (key: string) => {
    if (key === 'breakout') return { active: breakoutActive, count: breakoutCount, pairs: cards.breakout.pairs };
    if (key === 'reversal') return { active: reversalActive, count: reversalCount, pairs: cards.reversal.pairs };
    if (key === 'continuation') return { active: continuationActive, count: continuationCount, pairs: cards.continuation.pairs };
    return { active: false, count: 0, pairs: [] };
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      {patterns.map((pattern) => {
        const liveData = getPatternData(pattern.key);
        const isActive = liveData.active && liveData.count > 0;
        const Icon = pattern.icon;

        return (
          <div
            key={pattern.key}
            className={`relative p-6 rounded-lg border transition-all duration-300 ${
              isActive
                ? 'bg-card/50 border-primary shadow-lg shadow-primary/20 animate-pulse'
                : 'bg-card/30 border-border/50'
            }`}
          >
            <div className="flex items-start gap-3 mb-4">
              <Icon className={`h-6 w-6 ${pattern.iconColor}`} />
              <div className="flex-1">
                <h3 className="font-bold text-base text-foreground">
                  {pattern.title}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {pattern.subtitle}
                </p>
              </div>
            </div>
            
            <div className="flex gap-2 mb-4">
              {pattern.timeframes.map((tf) => (
                <div
                  key={tf}
                  className="px-3 py-1 rounded-md bg-background/50 border border-border/50"
                >
                  <span className="text-xs font-medium text-foreground">{tf}</span>
                </div>
              ))}
            </div>

            {isActive ? (
              <div className="text-sm">
                <span className="text-foreground font-medium">
                  {liveData.pairs.join(', ')} – {liveData.count} active
                </span>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">
                Waiting for setup conditions
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
