import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';

interface PremiumLiveToggleProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  tradesThisWeek: number;
  maxTradesPerWeek: number;
}

export function PremiumLiveToggle({
  enabled,
  onToggle,
  tradesThisWeek,
  maxTradesPerWeek
}: PremiumLiveToggleProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  const handleToggle = () => {
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 300);
    onToggle(!enabled);
  };

  return (
    <Card className="bg-gradient-to-r from-primary to-purple-600 p-6 shadow-lg border-0">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            Premium Live Trading
          </h2>
          <p className="text-blue-100 text-sm mt-1">
            24/7 automated market scanning with ICT/SMC patterns
          </p>
        </div>
        <Switch
          checked={enabled}
          onCheckedChange={handleToggle}
          className={`transition-all duration-300 ${isAnimating ? 'scale-110' : 'scale-100'}`}
        />
      </div>
      <div className="flex items-center justify-between text-white">
        <div className="flex items-center gap-2">
          <div
            className={`w-3 h-3 rounded-full ${
              enabled ? 'bg-green-400 animate-pulse' : 'bg-gray-400'
            }`}
          />
          <span className="font-semibold">{enabled ? 'ACTIVE' : 'INACTIVE'}</span>
        </div>
        <div className="text-sm">
          <span className="font-mono">{tradesThisWeek}/{maxTradesPerWeek}</span>
          <span className="ml-1">trades this week</span>
        </div>
      </div>
    </Card>
  );
}
