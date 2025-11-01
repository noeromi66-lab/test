import { useEffect, useState } from "react";
import { X, Trash2, TrendingUp, TrendingDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { formatDistanceToNow } from "date-fns";

interface SmsAlert {
  id: string;
  alert_type: string;
  pair_symbol: string;
  strategy_type: string;
  message: string;
  sent_at: string;
  read: boolean;
  confidence: number;
  signal_direction: string;
  metadata: {
    chainId?: string;
    session?: string;
    timeframe?: string;
    direction?: 'BULLISH' | 'BEARISH';
    state?: 'pending' | 'awaiting_retest' | 'ready' | 'sms_sent';
    primaryLevel?: number;
    indicatorCount?: number;
    entry?: number;
    stopLoss?: number;
    takeProfit?: number;
    reasoning?: string;
  };
}

interface NotificationsListProps {
  onClose: () => void;
}

const NotificationsList = ({ onClose }: NotificationsListProps) => {
  const [alerts, setAlerts] = useState<SmsAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStrategy, setFilterStrategy] = useState<string>('ALL');

  const fetchNotifications = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) return;

      const { data, error } = await supabase
        .from('sms_alerts')
        .select('*')
        .eq('user_id', session.user.id)
        .order('sent_at', { ascending: false });

      if (error) throw error;
      setAlerts((data || []) as SmsAlert[]);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteAlert = async (id: string) => {
    try {
      const { error } = await supabase
        .from('sms_alerts')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setAlerts(prev => prev.filter(n => n.id !== id));
    } catch (error) {
      console.error('Error deleting alert:', error);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await supabase
        .from('sms_alerts')
        .update({ read: true })
        .eq('id', id);
      
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const channel = supabase
      .channel('sms-alerts-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'sms_alerts'
        },
        () => {
          fetchNotifications();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const getBorderColor = (confidence: number) => {
    if (confidence >= 80) return 'border-l-4 border-l-green-500';
    if (confidence >= 50) return 'border-l-4 border-l-yellow-500';
    if (confidence > 0) return 'border-l-4 border-l-gray-500';
    return 'border-l-4 border-l-red-500';
  };

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 80) return 'bg-green-500/20 text-green-400';
    if (confidence >= 50) return 'bg-yellow-500/20 text-yellow-400';
    if (confidence > 0) return 'bg-gray-500/20 text-gray-400';
    return 'bg-red-500/20 text-red-400';
  };

  const filteredAlerts = filterStrategy === 'ALL' 
    ? alerts 
    : alerts.filter(a => a.strategy_type === filterStrategy);

  const strongSignals = alerts.filter(a => a.confidence >= 80).length;
  const unreadCount = alerts.filter(a => !a.read).length;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Recent Alerts</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Filter and Stats */}
        <div className="p-4 border-b space-y-3">
          <div className="flex items-center gap-3">
            <Select value={filterStrategy} onValueChange={setFilterStrategy}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by strategy" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Strategies</SelectItem>
                <SelectItem value="SCALPER">SCALPER</SelectItem>
                <SelectItem value="INTRADAY_BREAKOUT">Breakout</SelectItem>
                <SelectItem value="INTRADAY_REVERSAL">Reversal</SelectItem>
                <SelectItem value="INTRADAY_CONTINUATION">Continuation</SelectItem>
              </SelectContent>
            </Select>
            
            <div className="flex gap-3 text-sm text-muted-foreground ml-auto">
              <span>{alerts.length} Total</span>
              <span className="text-green-400">{strongSignals} Strong</span>
              <span className="text-amber-400">{unreadCount} Unread</span>
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1 p-4">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading alerts...</div>
          ) : filteredAlerts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {filterStrategy === 'ALL' ? 'No alerts yet. Click "Analyze Trade Setup" to generate signals.' : `No ${filterStrategy} alerts found.`}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAlerts.map((alert) => {
                const metadata = alert.metadata || {};

                return (
                  <Card 
                    key={alert.id} 
                    className={`p-4 hover:border-primary/50 transition-colors cursor-pointer ${getBorderColor(alert.confidence || 0)} ${alert.read ? 'opacity-70' : ''}`}
                    onClick={() => markAsRead(alert.id)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="secondary" className="text-xs">
                            {alert.pair_symbol}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {alert.strategy_type}
                          </Badge>
                          <Badge className={`text-xs ${getConfidenceBadge(alert.confidence || 0)}`}>
                            {alert.confidence || 0}% Confidence
                          </Badge>
                          {metadata?.direction && (
                            <Badge 
                              variant="outline" 
                              className={`text-xs flex items-center gap-1 ${
                                metadata.direction === 'BULLISH' 
                                  ? 'border-green-500/50 text-green-400' 
                                  : 'border-red-500/50 text-red-400'
                              }`}
                            >
                              {metadata.direction === 'BULLISH' ? (
                                <TrendingUp className="w-3 h-3" />
                              ) : (
                                <TrendingDown className="w-3 h-3" />
                              )}
                              {metadata.direction}
                            </Badge>
                          )}
                          {metadata?.session && (
                            <Badge variant="outline" className="text-xs">
                              {metadata.session}
                            </Badge>
                          )}
                          {metadata?.timeframe && (
                            <Badge variant="outline" className="text-xs">
                              {metadata.timeframe}
                            </Badge>
                          )}
                        </div>

                        <p className="text-sm">{alert.message}</p>

                        {metadata?.reasoning && (
                          <p className="text-xs text-muted-foreground italic">
                            {metadata.reasoning}
                          </p>
                        )}

                        {metadata?.entry && metadata?.stopLoss && metadata?.takeProfit && (
                          <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground pt-2 border-t">
                            <div>
                              <span className="text-muted-foreground/70">Entry:</span>
                              <span className="ml-1 font-mono">{metadata.entry.toFixed(5)}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground/70">SL:</span>
                              <span className="ml-1 font-mono">{metadata.stopLoss.toFixed(5)}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground/70">TP:</span>
                              <span className="ml-1 font-mono">{metadata.takeProfit.toFixed(5)}</span>
                            </div>
                          </div>
                        )}

                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(alert.sent_at), { addSuffix: true })}
                        </p>
                      </div>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteAlert(alert.id);
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </Card>
    </div>
  );
};

export default NotificationsList;
