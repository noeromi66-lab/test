import React from 'react';
import { Search, Clock, Info } from 'lucide-react';

interface Signal {
  status: 'SIGNAL' | 'HOLD';
  pair: string;
  strategy: string;
  reason?: string;
  suggestion?: string;
}

interface HoldCardProps {
  signal: Signal;
}

export function HoldCard({ signal }: HoldCardProps) {
  return (
    <div className="mt-6 p-6 bg-secondary/20 border-2 border-border rounded-lg">
      <div className="flex justify-center mb-4">
        <div className="p-4 bg-background rounded-full shadow-sm">
          <Search className="w-12 h-12 text-muted-foreground" />
        </div>
      </div>
      
      <h2 className="text-xl font-bold text-center mb-2 text-foreground">
        No High-Probability Setup Detected
      </h2>
      
      <div className="p-4 bg-background rounded-lg mb-4">
        <div className="flex items-start gap-2">
          <Info className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-semibold text-sm mb-1">Reason:</p>
            <p className="text-sm text-muted-foreground">{signal.reason}</p>
          </div>
        </div>
      </div>
      
      <div className="p-4 bg-accent/10 border border-accent/30 rounded-lg mb-4">
        <div className="flex items-start gap-2">
          <Clock className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-semibold text-sm mb-1 text-accent">Suggestion:</p>
            <p className="text-sm text-accent/80">{signal.suggestion}</p>
          </div>
        </div>
      </div>
      
      <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
        <p className="text-sm text-green-700 dark:text-green-400">
          <strong>✓ You're protected.</strong> We only signal when 4+ institutional levels align.
        </p>
      </div>
    </div>
  );
}
