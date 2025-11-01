import { ArrowUp, ArrowDown, Minus, Target, Shield, TrendingUp, Clock, AlertTriangle, Lightbulb, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";

interface SignalData {
  signal: 'BUY' | 'SELL' | 'HOLD';
  confidence: number;
  entryPrice: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
  reasoning: string;
  timeframe: string;
  timestamp: string;
  recommended_monitoring_time?: {
    M5: string;
    M15: string;
  };
  next_actions?: {
    if_execute: string;
    if_wait: string;
    monitor_levels: number[];
  };
  profit_tips?: string[];
  ictAnalysis?: {
    rating: string;
    orderBlock: string;
    fvg: string;
    liquidity: string;
    validOB: string;
    sniperPlan: Array<{
      step: number;
      action: string;
      nb: string;
    }>;
    orderDetails: {
      type: string;
      entry: number;
      slPips: number;
      tp1Pips: number;
      tp2Pips: number;
      rr: string;
    };
    management: string;
  };
}

interface SignalCardProps {
  signal: SignalData | null;
  loading?: boolean;
  onRefresh?: () => void;
}

const SignalCard = ({ signal, loading, onRefresh }: SignalCardProps) => {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (!onRefresh) return;
    
    setRefreshing(true);
    try {
      await onRefresh();
      toast({
        title: "Analysis Refreshed",
        description: "Signal has been re-analyzed with latest market data",
      });
    } catch (error) {
      toast({
        title: "Refresh Failed",
        description: "Could not refresh analysis. Please try again.",
        variant: "destructive",
      });
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <Card className="border-border shadow-card animate-pulse">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-muted-foreground">
            AI SNIPER SIGNAL
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="h-8 bg-muted rounded"></div>
            <div className="h-4 bg-muted rounded w-3/4"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!signal) {
    return (
      <Card className="border-border shadow-card">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-muted-foreground">
            AI SNIPER SIGNAL
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Click the button to generate a multi-timeframe signal
          </p>
        </CardContent>
      </Card>
    );
  }

  const getSignalColor = () => {
    switch (signal.signal) {
      case 'BUY': return 'text-success border-success/50 bg-success/10';
      case 'SELL': return 'text-destructive border-destructive/50 bg-destructive/10';
      default: return 'text-muted-foreground border-border bg-muted/50';
    }
  };

  const getSignalIcon = () => {
    switch (signal.signal) {
      case 'BUY': return <ArrowUp className="w-5 h-5" />;
      case 'SELL': return <ArrowDown className="w-5 h-5" />;
      default: return <Minus className="w-5 h-5" />;
    }
  };

  const riskRewardRatio = signal.entryPrice && signal.stopLoss && signal.takeProfit
    ? ((signal.takeProfit - signal.entryPrice) / (signal.entryPrice - signal.stopLoss)).toFixed(2)
    : 'N/A';

  const hasTradeDetails = signal.entryPrice !== null && signal.stopLoss !== null && signal.takeProfit !== null;
  const isHoldSignal = signal.signal === 'HOLD';

  // Safe rendering with fallbacks
  const displayTimeframe = signal.timeframe || 'N/A';
  const displayConfidence = signal.confidence || 0;
  const displayReasoning = signal.reasoning || 'No analysis available';

  return (
    <Card className="border-border shadow-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-muted-foreground">
            AI SNIPER SIGNAL
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="font-mono text-xs">
              {displayTimeframe}
            </Badge>
            {isHoldSignal && onRefresh && (
              <Button 
                size="sm" 
                variant="outline"
                onClick={handleRefresh}
                disabled={refreshing}
                className="gap-1 h-7"
              >
                <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
                <span className="text-xs">Refresh</span>
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className={`flex items-center justify-between p-4 rounded-lg border-2 ${getSignalColor()}`}>
          <div className="flex items-center gap-3">
            {getSignalIcon()}
            <div>
              <span className="text-2xl font-bold">{signal.signal}</span>
              {isHoldSignal && (
                <p className="text-xs text-muted-foreground mt-0.5">No Trade Conditions Met</p>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-muted-foreground">Confidence</div>
            <div className="text-xl font-bold">{displayConfidence}%</div>
          </div>
        </div>

        {hasTradeDetails ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-secondary/50 p-3 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <Target className="w-4 h-4 text-primary" />
                  <span className="text-xs text-muted-foreground">Entry</span>
                </div>
                <div className="text-lg font-bold text-foreground">
                  ${signal.entryPrice!.toFixed(5)}
                </div>
              </div>

              <div className="bg-secondary/50 p-3 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <Shield className="w-4 h-4 text-destructive" />
                  <span className="text-xs text-muted-foreground">Stop Loss</span>
                </div>
                <div className="text-lg font-bold text-foreground">
                  ${signal.stopLoss!.toFixed(5)}
                </div>
              </div>

              <div className="bg-secondary/50 p-3 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="w-4 h-4 text-success" />
                  <span className="text-xs text-muted-foreground">Take Profit</span>
                </div>
                <div className="text-lg font-bold text-foreground">
                  ${signal.takeProfit!.toFixed(5)}
                </div>
              </div>

              <div className="bg-secondary/50 p-3 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-muted-foreground">R:R Ratio</span>
                </div>
                <div className="text-lg font-bold text-primary">
                  1:{riskRewardRatio}
                </div>
              </div>
            </div>

            {signal.recommended_monitoring_time && (
              <div className="bg-secondary/50 p-3 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-primary" />
                  <span className="text-xs text-muted-foreground font-semibold">Recommended Monitoring Time</span>
                </div>
                <div className="text-sm font-bold text-foreground space-x-3">
                  <span>M5: {signal.recommended_monitoring_time.M5}</span>
                  <span className="text-muted-foreground">•</span>
                  <span>M15: {signal.recommended_monitoring_time.M15}</span>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-3">
            <div className="bg-muted/30 p-3 rounded-lg border border-border">
              <p className="text-sm text-muted-foreground text-center mb-3">
                No entry levels for HOLD signal. Use this money management guide:
              </p>
            </div>
            
            <div className="bg-gradient-to-br from-primary/5 to-secondary/5 border border-primary/20 rounded-lg p-4">
              <h4 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                <Target className="w-4 h-4 text-primary" />
                Money Management Tiers (Base: 5,000€)
              </h4>
              
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center p-2 bg-destructive/10 rounded border border-destructive/30">
                  <span className="font-semibold text-destructive">Pallier -2</span>
                  <span className="text-muted-foreground">0.5% risk</span>
                  <span className="font-mono text-foreground">25€ (-500$ / 3 SL)</span>
                </div>
                
                <div className="flex justify-between items-center p-2 bg-destructive/5 rounded border border-destructive/20">
                  <span className="font-semibold text-destructive">Pallier -1</span>
                  <span className="text-muted-foreground">1% risk</span>
                  <span className="font-mono text-foreground">50€ (500$ / 3 TP)</span>
                </div>
                
                <div className="flex justify-between items-center p-2 bg-secondary/50 rounded border border-border">
                  <span className="font-semibold text-foreground">Pallier 0</span>
                  <span className="text-muted-foreground">2% risk</span>
                  <span className="font-mono text-foreground">100€ (15,000$ / 3 TP)</span>
                </div>
                
                <div className="flex justify-between items-center p-2 bg-success/10 rounded border border-success/30">
                  <span className="font-semibold text-success">Pallier 1</span>
                  <span className="text-muted-foreground">4% risk</span>
                  <span className="font-mono text-foreground">200€ (25,000$ / 3 TP)</span>
                </div>
                
                <div className="flex justify-between items-center p-2 bg-success/15 rounded border border-success/40">
                  <span className="font-semibold text-success">Pallier 2</span>
                  <span className="text-muted-foreground">5% risk</span>
                  <span className="font-mono text-foreground">250€</span>
                </div>
                
                <div className="flex justify-between items-center p-2 bg-success/20 rounded border border-success/50">
                  <span className="font-semibold text-success">Pallier 3</span>
                  <span className="text-muted-foreground">6% risk</span>
                  <span className="font-mono text-foreground">300€</span>
                </div>
              </div>
              
              <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border">
                💡 Adjust tiers based on your account size. Always calculate: (Account × Risk%) / SL pips = Lot size
              </p>
            </div>
          </div>
        )}

        {signal.next_actions && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-xs text-amber-400 font-semibold mb-1">MANUAL EXECUTION REQUIRED</p>
              <p className="text-xs text-foreground leading-relaxed">
                {signal.next_actions.if_execute.split('.').slice(0, 2).join('.')}...
              </p>
            </div>
          </div>
        )}

        <div className="p-3 bg-muted/50 rounded-lg">
          <p className="text-sm text-foreground leading-relaxed">
            {displayReasoning.split('.')[0]}.
          </p>
        </div>

        {signal.profit_tips && signal.profit_tips.length > 0 && (
          <Collapsible>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="w-full flex items-center justify-center gap-2 text-primary hover:text-primary">
                <Lightbulb className="w-4 h-4" />
                <span className="font-semibold">Profit Maximization Tips</span>
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2">
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                <ul className="text-xs space-y-2 text-foreground">
                  {signal.profit_tips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="mt-0.5">{tip.split(' ')[0]}</span>
                      <span>{tip.split(' ').slice(1).join(' ')}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CollapsibleContent>
          </Collapsible>
        )}

        {signal.ictAnalysis && (
          <div className="mt-6 space-y-4 border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">ICT/SMC SNIPER PLAN</h3>
              <Badge variant="default" className="text-sm">
                {signal.ictAnalysis.rating} ★
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 bg-secondary/30 rounded">
                <span className="font-semibold">Order Block:</span> {signal.ictAnalysis.orderBlock}
              </div>
              <div className="p-2 bg-secondary/30 rounded">
                <span className="font-semibold">FVG:</span> {signal.ictAnalysis.fvg}
              </div>
              <div className="p-2 bg-secondary/30 rounded">
                <span className="font-semibold">Liquidity:</span> {signal.ictAnalysis.liquidity}
              </div>
              <div className="p-2 bg-secondary/30 rounded">
                <span className="font-semibold">Valid OB:</span> {signal.ictAnalysis.validOB}
              </div>
            </div>

            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 space-y-3">
              <h4 className="font-semibold text-sm text-foreground">Execution Steps:</h4>
              {signal.ictAnalysis.sniperPlan?.map((step) => (
                <div key={step.step} className="space-y-1">
                  <p className="text-sm text-foreground">
                    <span className="font-bold text-primary">Étape {step.step}:</span> {step.action}
                  </p>
                  <p className="text-xs text-muted-foreground italic pl-4">
                    NB: {step.nb}
                  </p>
                </div>
              )) || <p className="text-xs text-muted-foreground">No execution plan available</p>}
            </div>

            {signal.ictAnalysis.orderDetails && (
              <div className="bg-gradient-to-r from-primary/10 to-success/10 border border-primary/30 rounded-lg p-4">
                <h4 className="font-semibold text-sm text-foreground mb-2">Order Details:</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div><span className="font-semibold">Type:</span> {signal.ictAnalysis.orderDetails.type}</div>
                  <div><span className="font-semibold">Entry:</span> {signal.ictAnalysis.orderDetails.entry}</div>
                  <div><span className="font-semibold">SL:</span> {signal.ictAnalysis.orderDetails.slPips} pips</div>
                  <div><span className="font-semibold">TP1:</span> {signal.ictAnalysis.orderDetails.tp1Pips} pips</div>
                  <div><span className="font-semibold">TP2:</span> {signal.ictAnalysis.orderDetails.tp2Pips} pips</div>
                  <div><span className="font-semibold">RR:</span> {signal.ictAnalysis.orderDetails.rr}</div>
                </div>
                <div className="mt-3 pt-3 border-t border-primary/20">
                  <p className="text-xs text-foreground">
                    <span className="font-semibold">Management:</span> {signal.ictAnalysis.management}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="text-xs text-muted-foreground text-center">
          Generated {new Date(signal.timestamp).toLocaleTimeString()}
        </div>
      </CardContent>
    </Card>
  );
};

export default SignalCard;
