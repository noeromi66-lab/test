import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CheckCircle2, RefreshCw, ChevronUp, ChevronDown } from 'lucide-react';
import { HoldCard } from './HoldCard';
import { Collapsible, CollapsibleContent } from '@/components/ui/collapsible';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';

interface SniperSignal {
  status: 'SIGNAL' | 'HOLD';
  pair: string;
  strategy: string;
  orderType?: string;
  entryPrice?: number;
  currentPrice?: number;
  distancePips?: number;
  stopLoss?: number;
  takeProfit1?: number;
  takeProfit2?: number;
  confluenceScore?: string;
  confidencePercent?: number;
  confluencesText?: string[];
  triggerProbability?: string;
  winrateIfTriggered?: string;
  expirationHours?: number;
  riskRewardRatio?: string;
  explanation?: string;
  reason?: string;
  suggestion?: string;
}

interface SniperSignalCardProps {
  signal: SniperSignal | null;
  isLoading?: boolean;
  onRefresh?: () => void;
}

export function SniperSignalCard({ signal, isLoading, onRefresh }: SniperSignalCardProps) {
  const { toast } = useToast();
  const [isExpanded, setIsExpanded] = useState(true);
  const decimals = signal?.pair?.includes('JPY') ? 3 : 5;

  const handleCopyDetails = () => {
    if (!signal) return;
    
    const details = `
${signal.orderType} - ${signal.pair}
Entry: ${signal.entryPrice?.toFixed(decimals)}
Current: ${signal.currentPrice?.toFixed(decimals)}
Distance: ${signal.distancePips?.toFixed(1)} pips
SL: ${signal.stopLoss?.toFixed(decimals)}
TP1: ${signal.takeProfit1?.toFixed(decimals)}
TP2: ${signal.takeProfit2?.toFixed(decimals)}
R:R: ${signal.riskRewardRatio}
Confidence: ${signal.confidencePercent}%
${signal.explanation || ''}
    `.trim();
    
    navigator.clipboard.writeText(details);
    toast({
      title: "Copied to clipboard",
      description: "Trade details copied successfully"
    });
  };

  if (!signal) {
    return (
      <div className="p-6 rounded-lg border border-border/50 bg-card/30">
        <div className="text-center text-muted-foreground">
          <p>Click "Analyze Trade Setup" to analyze current market conditions</p>
        </div>
      </div>
    );
  }

  if (signal.status === 'HOLD') {
    return <HoldCard signal={signal} />;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border/50 bg-black/40">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-base font-bold text-foreground">
                {signal.orderType}
              </span>
              <span className="text-base font-medium text-foreground">–</span>
              <span className="text-base font-bold text-foreground">{signal.pair}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-foreground">{signal.confluenceScore}</span>
              <span className="text-muted-foreground">–</span>
              <span className="text-green-400 font-medium">{signal.confidencePercent}% confidence</span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-foreground hover:text-foreground"
          >
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>

        <Collapsible open={isExpanded}>
          <CollapsibleContent>
            <Separator className="my-4 bg-border/30" />
            
            {/* Price Information */}
            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Entry Price:</span>
                <span className="text-sm font-bold text-foreground">{signal.entryPrice?.toFixed(decimals)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Current Price:</span>
                <span className="text-sm font-bold text-foreground">{signal.currentPrice?.toFixed(decimals)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Distance:</span>
                <span className="text-sm font-bold text-primary">{signal.distancePips?.toFixed(1)} pips</span>
              </div>
            </div>

            {/* Confluence Factors */}
            {signal.confluencesText && signal.confluencesText.length > 0 && (
              <div className="mb-6">
                <h4 className="text-sm font-semibold mb-3 text-foreground">
                  Confluence Factors:
                </h4>
                <div className="space-y-2">
                  {signal.confluencesText.map((factor, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                      <span className="text-foreground">{factor}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stop Loss & Take Profit */}
            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Stop Loss:</span>
                <span className="text-sm font-bold text-red-400">{signal.stopLoss?.toFixed(decimals)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">TP1:</span>
                <span className="text-sm font-bold text-green-400">{signal.takeProfit1?.toFixed(decimals)}</span>
              </div>
              {signal.takeProfit2 && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">TP2:</span>
                  <span className="text-sm font-bold text-green-400">{signal.takeProfit2?.toFixed(decimals)}</span>
                </div>
              )}
            </div>

            {/* Risk/Reward & Stats */}
            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Risk:Reward Ratio:</span>
                <span className="text-sm font-bold text-foreground">{signal.riskRewardRatio}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Trigger Probability:</span>
                <span className="text-sm font-bold text-foreground">{signal.triggerProbability}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Winrate if Triggered:</span>
                <span className="text-sm font-bold text-green-400">{signal.winrateIfTriggered}</span>
              </div>
            </div>

            {/* Explanation */}
            {signal.explanation && (
              <div className="mb-6">
                <h4 className="text-sm font-semibold mb-2 text-foreground">
                  Explanation:
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {signal.explanation}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 mt-6">
              <Button 
                onClick={handleCopyDetails}
                variant="outline"
                className="flex-1 border-border/50 text-foreground hover:bg-background/50"
              >
                Copy Trade Details
              </Button>
              <Button
                onClick={onRefresh}
                variant="outline"
                size="icon"
                disabled={isLoading}
                className="border-border/50 text-foreground hover:bg-background/50"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    </div>
  );
}
