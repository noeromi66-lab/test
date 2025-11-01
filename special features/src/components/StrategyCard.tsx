import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface StrategyCardProps {
  title: string;
  subtitle: string;
  percentage: number;
  timeframes: string[];
  icon: React.ReactNode;
  isExpanded?: boolean;
  onExpandChange?: (expanded: boolean) => void;
}

export function StrategyCard({
  title,
  subtitle,
  percentage,
  timeframes,
  icon,
  isExpanded: controlledExpanded,
  onExpandChange
}: StrategyCardProps) {
  const [internalExpanded, setInternalExpanded] = useState(false);
  const isExpanded = controlledExpanded !== undefined ? controlledExpanded : internalExpanded;

  const handleExpandChange = (expanded: boolean) => {
    if (onExpandChange) {
      onExpandChange(expanded);
    } else {
      setInternalExpanded(expanded);
    }
  };

  return (
    <Collapsible
      open={isExpanded}
      onOpenChange={handleExpandChange}
      className="rounded-lg border border-yellow-500/30 bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 overflow-hidden"
    >
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="text-yellow-400">
              {icon}
            </div>
            <div>
              <h3 className="font-bold text-base text-foreground">{title}</h3>
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge className="bg-green-500/20 text-green-400 border-green-500/30 font-bold">
              {percentage}%
            </Badge>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="text-foreground hover:text-foreground">
                {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>
            </CollapsibleTrigger>
          </div>
        </div>

        <CollapsibleContent>
          <div className="flex gap-2 mt-3 pt-3 border-t border-border/30">
            {timeframes.map((tf) => (
              <div
                key={tf}
                className="px-3 py-1 rounded-md bg-background/50 border border-border/50"
              >
                <span className="text-xs font-medium text-foreground">{tf}</span>
              </div>
            ))}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
