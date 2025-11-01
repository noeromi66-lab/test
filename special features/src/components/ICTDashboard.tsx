import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Target, TrendingUp, TrendingDown, AlertCircle, CheckCircle2, Clock, X } from "lucide-react";
import type { ICTMonitorState, ICTSignal, ICTAlert, OrderBlock, BreakerBlock, FairValueGap } from "@/types/ict-strategy.types";

const PAIRS = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'XAU/USD', 'GBP/JPY'];

export function ICTDashboard() {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [selectedPairs, setSelectedPairs] = useState<string[]>(PAIRS);
  const [orderBlocks, setOrderBlocks] = useState<OrderBlock[]>([]);
  const [breakerBlocks, setBreakerBlocks] = useState<BreakerBlock[]>([]);
  const [fvgs, setFvgs] = useState<FairValueGap[]>([]);
  const [signals, setSignals] = useState<ICTSignal[]>([]);
  const [alerts, setAlerts] = useState<ICTAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [userEmail, setUserEmail] = useState<string>("");

  // Load monitoring state on mount
  useEffect(() => {
    loadMonitoringState();
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      if (isMonitoring) loadData();
    }, 60000);
    return () => clearInterval(interval);
  }, [isMonitoring]);

  async function loadMonitoringState() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      setUserEmail(user.email || "");
      
      // Load monitoring state from database
      const { data, error } = await supabase.functions.invoke('ict-get-status');
      
      if (error) {
        console.error('Error fetching state:', error);
        return;
      }
      
      if (data) {
        setIsMonitoring(data.is_monitoring || false);
        if (data.monitored_pairs) {
          setSelectedPairs(data.monitored_pairs);
        }
      }
    } catch (error) {
      console.error('Load state error:', error);
    }
  }

  useEffect(() => {
    const channel = supabase
      .channel('ict-updates')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'ict_signals' }, payload => {
        setSignals(prev => [payload.new as ICTSignal, ...prev]);
        const signal = payload.new as any;
        toast.success(`New ${signal.direction} signal on ${signal.pair}`);
        
        // Send email notification for signals
        if (userEmail) {
          sendEmailNotification({
            type: 'signal',
            signal: {
              pair: signal.pair,
              direction: signal.direction,
              entry: signal.entry_price,
              stopLoss: signal.stop_loss,
              tp1: signal.take_profit_1,
              tp2: signal.take_profit_2,
              tp3: signal.take_profit_3,
              confidence: signal.confidence,
              explanation: signal.explanation,
            }
          });
        }
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'ict_alerts' }, payload => {
        setAlerts(prev => [payload.new as ICTAlert, ...prev]);
        const alert = payload.new as ICTAlert;
        if (alert.priority === 'critical' || alert.priority === 'high') {
          toast.error(alert.message);
          
          // Send email notification for critical/high priority alerts
          if (userEmail) {
            sendEmailNotification({
              type: 'alert',
              alert: {
                type: alert.type,
                message: alert.message,
                priority: alert.priority,
                pair: alert.pair,
              }
            });
          }
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [userEmail]);

  async function loadData() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [zonesRes, signalsRes, alertsRes] = await Promise.all([
        supabase.from('ict_zones').select('*').eq('user_id', user.id).eq('status', 'active'),
        supabase.from('ict_signals').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10),
        supabase.from('ict_alerts').select('*').eq('user_id', user.id).eq('read', false).order('created_at', { ascending: false })
      ]);

      if (zonesRes.data) {
        const obs = zonesRes.data.filter(z => z.zone_type === 'order_block').map(z => ({ ...(z.zone_data as any), id: z.id } as OrderBlock));
        const brs = zonesRes.data.filter(z => z.zone_type === 'breaker_block').map(z => ({ ...(z.zone_data as any), id: z.id } as BreakerBlock));
        const fvgData = zonesRes.data.filter(z => z.zone_type === 'fvg').map(z => ({ ...(z.zone_data as any), id: z.id } as FairValueGap));
        setOrderBlocks(obs);
        setBreakerBlocks(brs);
        setFvgs(fvgData);
      }
      if (signalsRes.data) setSignals(signalsRes.data as any);
      if (alertsRes.data) setAlerts(alertsRes.data as any);
      
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setLoading(false);
    }
  }

  async function toggleMonitoring() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      const newState = !isMonitoring;
      
      // Call appropriate edge function
      const functionName = newState ? 'ict-monitor-start' : 'ict-monitor-stop';
      const { error } = await supabase.functions.invoke(functionName);
      
      if (error) {
        toast.error('Failed to update monitoring state');
        console.error('Toggle error:', error);
        return;
      }
      
      setIsMonitoring(newState);
      toast.success(newState ? '✅ Monitoring started - saved to your account' : '⏸️ Monitoring stopped');
    } catch (error) {
      console.error('Toggle error:', error);
      toast.error('Failed to toggle monitoring');
    }
  }

  async function sendEmailNotification(data: { type: 'signal' | 'alert', signal?: any, alert?: any }) {
    try {
      const subject = data.type === 'signal' 
        ? `🎯 ICT ${data.signal.direction} Signal - ${data.signal.pair}`
        : `📢 ICT Alert - ${data.alert.pair}`;

      await supabase.functions.invoke('send-ict-email', {
        body: {
          to: userEmail,
          subject,
          ...(data.signal && { signal: data.signal }),
          ...(data.alert && { alert: data.alert }),
        }
      });
    } catch (error) {
      console.error('Email notification error:', error);
    }
  }

  async function markAlertRead(alertId: string) {
    try {
      await supabase.from('ict_alerts').update({ read: true }).eq('id', alertId);
      setAlerts(prev => prev.filter(a => a.id !== alertId));
    } catch (error) {
      console.error('Mark read error:', error);
    }
  }

  async function clearAllAlerts() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      await supabase.from('ict_alerts').delete().eq('user_id', user.id);
      setAlerts([]);
      toast.success('All alerts cleared');
    } catch (error) {
      console.error('Clear alerts error:', error);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <div className="grid md:grid-cols-3 gap-4">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Monitor Control */}
      <Card className="border-2">
        <CardHeader className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${isMonitoring ? 'bg-green-100 dark:bg-green-900' : 'bg-gray-100 dark:bg-gray-800'}`}>
                <Target className={`w-5 h-5 ${isMonitoring ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'}`} />
              </div>
              <span className="text-foreground">Live Monitor</span>
            </div>
            <div className="flex items-center gap-3">
              {isMonitoring && (
                <div className="flex items-center gap-2">
                  <span className="flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                  </span>
                  <span className="text-sm font-medium text-green-600 dark:text-green-400">Active</span>
                </div>
              )}
              <Switch checked={isMonitoring} onCheckedChange={toggleMonitoring} />
            </div>
          </CardTitle>
          <CardDescription className="text-base text-foreground">
            {isMonitoring 
              ? `✅ Scanning ${selectedPairs.length} pairs • Last update: ${lastUpdate.toLocaleTimeString()}` 
              : '⏸️ Monitoring paused - Toggle switch to start'}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-muted-foreground">Monitored Pairs</h4>
            <div className="flex flex-wrap gap-2">
              {PAIRS.map(pair => (
                <Badge 
                  key={pair} 
                  variant={selectedPairs.includes(pair) ? 'default' : 'outline'}
                  className="px-3 py-1 text-sm"
                >
                  {pair}
                </Badge>
              ))}
            </div>
            {userEmail && (
              <p className="text-xs text-muted-foreground mt-4 flex items-center gap-2">
                <span>📧</span>
                Email notifications enabled for <strong>{userEmail}</strong>
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Active Zones */}
      <div className="grid md:grid-cols-3 gap-4">
        {/* Order Blocks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Order Blocks ({orderBlocks.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 max-h-96 overflow-y-auto">
            {orderBlocks.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No active order blocks</p>
            ) : (
              orderBlocks.slice(0, 10).map(ob => (
                <div key={ob.id} className="p-3 border rounded-lg space-y-1">
                  <div className="flex items-center justify-between">
                    <Badge variant={ob.type === 'bullish' ? 'default' : 'destructive'}>
                      {ob.type === 'bullish' ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                      {ob.type.toUpperCase()}
                    </Badge>
                    {ob.retested && <Badge variant="outline">Retested</Badge>}
                  </div>
                  <p className="text-sm font-medium">High: {ob.high.toFixed(5)}</p>
                  <p className="text-sm font-medium">Low: {ob.low.toFixed(5)}</p>
                  <p className="text-xs text-muted-foreground">Strength: {Math.round(ob.strength * 10) / 10}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Breaker Blocks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Breaker Blocks ({breakerBlocks.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 max-h-96 overflow-y-auto">
            {breakerBlocks.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No active breaker blocks</p>
            ) : (
              breakerBlocks.slice(0, 10).map(br => (
                <div key={br.id} className="p-3 border rounded-lg space-y-1 bg-yellow-50 dark:bg-yellow-950">
                  <div className="flex items-center justify-between">
                    <Badge variant={br.direction === 'bullish' ? 'default' : 'destructive'}>
                      BREAKER → {br.direction.toUpperCase()}
                    </Badge>
                    {br.chochConfirmed && <CheckCircle2 className="w-4 h-4 text-green-600" />}
                  </div>
                  <p className="text-sm font-medium">High: {br.high.toFixed(5)}</p>
                  <p className="text-sm font-medium">Low: {br.low.toFixed(5)}</p>
                  <p className="text-xs text-muted-foreground">
                    CHoCH: {br.chochConfirmed ? 'Confirmed ✅' : 'Pending ⏳'}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* FVGs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Fair Value Gaps ({fvgs.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 max-h-96 overflow-y-auto">
            {fvgs.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No active FVGs</p>
            ) : (
              fvgs.slice(0, 10).map(fvg => (
                <div key={fvg.id} className="p-3 border rounded-lg space-y-1">
                  <Badge variant={fvg.type === 'bullish' ? 'default' : 'destructive'}>
                    {fvg.type.toUpperCase()} FVG
                  </Badge>
                  <p className="text-sm font-medium">Top: {fvg.top.toFixed(5)}</p>
                  <p className="text-sm font-medium">Bottom: {fvg.bottom.toFixed(5)}</p>
                  <p className="text-xs text-muted-foreground">Size: {fvg.size.toFixed(1)} pips</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Signals */}
      {signals.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Signals</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {signals.map(signal => (
              <div key={signal.id} className="p-4 border rounded-lg space-y-2 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant={signal.direction === 'BUY' ? 'default' : 'destructive'} className="text-lg px-3 py-1">
                      {signal.direction} {signal.pair}
                    </Badge>
                    <Badge variant="outline">{signal.confidence.replace('_', ' ').toUpperCase()}</Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">{new Date(signal.timestamp).toLocaleString()}</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                  <div><span className="font-semibold">Entry:</span> {signal.entry?.toFixed(5)}</div>
                  <div><span className="font-semibold">SL:</span> {signal.stopLoss?.toFixed(5)}</div>
                  <div><span className="font-semibold">TP1:</span> {signal.tp1?.toFixed(5)}</div>
                  <div><span className="font-semibold">TP2:</span> {signal.tp2?.toFixed(5)}</div>
                </div>
                <p className="text-sm text-muted-foreground">{signal.explanation}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Alerts */}
      {alerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Live Alerts ({alerts.length})</span>
              <Button variant="ghost" size="sm" onClick={clearAllAlerts}>
                Clear All
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-96 overflow-y-auto">
            {alerts.map(alert => (
              <div key={alert.id} className={`p-3 border rounded-lg flex items-start justify-between ${
                alert.priority === 'critical' ? 'bg-red-50 dark:bg-red-950 border-red-200' :
                alert.priority === 'high' ? 'bg-orange-50 dark:bg-orange-950 border-orange-200' :
                alert.priority === 'medium' ? 'bg-yellow-50 dark:bg-yellow-950 border-yellow-200' :
                'bg-blue-50 dark:bg-blue-950 border-blue-200'
              }`}>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant={
                      alert.priority === 'critical' ? 'destructive' :
                      alert.priority === 'high' ? 'default' :
                      'outline'
                    }>
                      {alert.priority === 'critical' ? '🔴' : alert.priority === 'high' ? '🟠' : alert.priority === 'medium' ? '🟡' : '🔵'}
                      {alert.priority.toUpperCase()}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-sm">{alert.message}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => markAlertRead(alert.id)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
