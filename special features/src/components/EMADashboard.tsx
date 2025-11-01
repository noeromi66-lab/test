import React, { useEffect, useMemo, useState } from 'react';
import { Play, Pause, TrendingUp, TrendingDown, AlertCircle, Activity, Bell, Loader2, Target } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { MonitoringState } from '@/types/ema-strategy.types';

type SignalRow = {
  id?: string;
  pair: string;
  status: 'SIGNAL' | 'ALERT' | 'HOLD';
  direction?: 'BUY' | 'SELL';
  entry_price?: number;
  stop_loss?: number;
  take_profit_1?: number;
  take_profit_2?: number;
  signal_type?: string;
  confidence?: string;
  explanation?: string;
  created_at?: string;
};

type AlertRow = {
  id: string;
  pair: string;
  type: string;
  message: string;
  read: boolean;
  created_at: string;
};

function MonitoringToggle({
  isRunning,
  onToggle,
  lastScanTime,
  signalsCount,
  alertsCount,
}: {
  isRunning: boolean;
  onToggle: (running: boolean) => void;
  lastScanTime: string;
  signalsCount: number;
  alertsCount: number;
}) {
  return (
    <div className="rounded-xl p-6 shadow-lg text-white bg-gradient-to-r from-indigo-600 to-purple-600">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Activity className="w-6 h-6" />
            EMA Momentum Scanner
          </h2>
          <p className="text-indigo-100 text-sm mt-1">Real-time monitoring every 5 minutes</p>
        </div>
        <button
          onClick={() => onToggle(!isRunning)}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
            isRunning ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'
          }`}
        >
          {isRunning ? (
            <>
              <Pause className="w-5 h-5" />
              Stop
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              Start
            </>
          )}
        </button>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${isRunning ? 'bg-green-400 animate-pulse' : 'bg-gray-400'}`} />
          <span className="font-semibold">{isRunning ? 'SCANNING' : 'STOPPED'}</span>
        </div>
        <div className="text-sm">Last scan: {new Date(lastScanTime).toLocaleTimeString()}</div>
      </div>
      <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-indigo-400">
        <div>
          <div className="text-3xl font-bold">{signalsCount}</div>
          <div className="text-sm text-indigo-100">Signals</div>
        </div>
        <div>
          <div className="text-3xl font-bold">{alertsCount}</div>
          <div className="text-sm text-indigo-100">Alerts</div>
        </div>
      </div>
    </div>
  );
}

function PairCard({
  pair,
  lastSignal,
  isActive,
}: {
  pair: string;
  lastSignal?: { direction: 'BUY' | 'SELL'; type: string; time: string };
  isActive: boolean;
}) {
  return (
    <div className={`p-4 rounded-lg border-2 transition-all ${isActive ? 'bg-blue-50 border-blue-500 shadow-lg' : 'bg-gray-50 border-gray-200'}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="font-bold text-lg">{pair}</span>
        {isActive && <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse" />}
      </div>
      {lastSignal ? (
        <div className={`flex items-center gap-2 ${lastSignal.direction === 'BUY' ? 'text-green-600' : 'text-red-600'}`}>
          {lastSignal.direction === 'BUY' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
          <div>
            <div className="font-semibold">{lastSignal.direction}</div>
            <div className="text-xs text-gray-500">{lastSignal.type}</div>
            <div className="text-xs text-gray-400">{lastSignal.time}</div>
          </div>
        </div>
      ) : (
        <div className="text-sm text-gray-400">No recent signals</div>
      )}
    </div>
  );
}

function PairsMonitor({ pairs, signals }: { pairs: string[]; signals: SignalRow[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {pairs.map((pair) => {
        const lastSignal = signals
          .filter((s) => s.pair === pair && s.status === 'SIGNAL')
          .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())[0];
        const isActive = !!lastSignal && Date.now() - new Date(lastSignal.created_at || 0).getTime() < 30 * 60 * 1000;
        return (
          <PairCard
            key={pair}
            pair={pair}
            lastSignal={
              lastSignal
                ? {
                    direction: (lastSignal.direction as 'BUY' | 'SELL') || 'BUY',
                    type: lastSignal.signal_type || 'signal',
                    time: new Date(lastSignal.created_at || 0).toLocaleTimeString(),
                  }
                : undefined
            }
            isActive={!!isActive}
          />
        );
      })}
    </div>
  );
}

function RecentAlerts({
  alerts,
  onMarkAsRead,
  onClearAll,
}: {
  alerts: AlertRow[];
  onMarkAsRead: (id: string) => void;
  onClearAll: () => void;
}) {
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'signal':
        return <AlertCircle className="w-5 h-5 text-blue-600" />;
      case 'crossover':
        return <Activity className="w-5 h-5 text-purple-600" />;
      case 'momentum':
        return <TrendingUp className="w-5 h-5 text-green-600" />;
      default:
        return <Bell className="w-5 h-5 text-gray-600" />;
    }
  };
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'signal':
        return 'bg-blue-50 border-blue-200';
      case 'crossover':
        return 'bg-purple-50 border-purple-200';
      case 'momentum':
        return 'bg-green-50 border-green-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <Bell className="w-6 h-6" />
          Recent Alerts
        </h3>
        {alerts.length > 0 && (
          <button onClick={onClearAll} className="text-sm text-gray-500 hover:text-gray-700">
            Clear All
          </button>
        )}
      </div>
      {alerts.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No recent alerts</p>
          <p className="text-sm mt-1">Start monitoring to receive EMA signals</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 rounded-lg border transition-all cursor-pointer ${
                alert.read ? 'bg-gray-50 border-gray-200 opacity-60' : `${getTypeColor(alert.type)} shadow-sm`
              }`}
              onClick={() => !alert.read && onMarkAsRead(alert.id)}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5">{getTypeIcon(alert.type)}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-gray-800">{alert.pair}</span>
                    <span className="text-xs text-gray-500">{new Date(alert.created_at).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-sm text-gray-600">{alert.message}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SignalCard({
  signal,
}: {
  signal: {
    pair: string;
    direction: 'BUY' | 'SELL';
    entryPrice: number;
    stopLoss: number;
    takeProfit1: number;
    takeProfit2: number;
    signalType: string;
    confidence: string;
    explanation: string;
    createdAt: string;
  };
}) {
  const isBuy = signal.direction === 'BUY';
  const textColor = isBuy ? 'text-green-700' : 'text-red-700';
  const bgColor = isBuy ? 'bg-green-50' : 'bg-red-50';
  const borderColor = isBuy ? 'border-green-500' : 'border-red-500';
  const riskPips = Math.abs(signal.entryPrice - signal.stopLoss) * 10000;
  const reward1Pips = Math.abs(signal.takeProfit1 - signal.entryPrice) * 10000;
  const rr = riskPips ? (reward1Pips / riskPips).toFixed(1) : '—';

  return (
    <div className={`${bgColor} border-2 ${borderColor} rounded-lg p-6 shadow-lg`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {isBuy ? <TrendingUp className={`w-8 h-8 ${textColor}`} /> : <TrendingDown className={`w-8 h-8 ${textColor}`} />}
          <div>
            <div className={`text-xl font-bold ${textColor}`}>{signal.pair} • {signal.direction}</div>
            <div className="text-xs text-gray-500">{signal.signalType} • {signal.confidence}</div>
          </div>
        </div>
        <div className="text-xs text-gray-500">{new Date(signal.createdAt).toLocaleString()}</div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
        <div><b>Entry:</b> {signal.entryPrice?.toFixed(5)}</div>
        <div><b>SL:</b> {signal.stopLoss?.toFixed(5)}</div>
        <div><b>TP1:</b> {signal.takeProfit1?.toFixed(5)}</div>
        <div><b>TP2:</b> {signal.takeProfit2?.toFixed(5)}</div>
      </div>
      <div className="text-xs text-gray-500 mt-2">R:R ≈ {rr}</div>
      <p className="mt-3 text-sm text-gray-700">{signal.explanation}</p>
    </div>
  );
}

export function EMADashboard() {
  const [state, setState] = useState<MonitoringState>({
    isRunning: false,
    lastScanTime: new Date().toISOString(),
    scanInterval: 300000,
    pairs: ['EUR/USD', 'GBP/USD', 'USD/JPY', 'XAU/USD', 'GBP/JPY'],
    alertsCount: 0,
    signalsCount: 0,
  });
  const [signals, setSignals] = useState<SignalRow[]>([]);
  const [alerts, setAlerts] = useState<AlertRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  async function fetchState() {
    try {
      const { data, error } = await supabase.functions.invoke('ema-get-state');
      if (error) throw error;
      if (data) setState(data);
    } catch (error: any) {
      console.error('Error fetching state:', error);
      toast.error(error.message || 'Failed to fetch state');
    }
  }

  async function fetchSignals() {
    try {
      const { data, error } = await supabase.functions.invoke('ema-get-signals');
      if (error) throw error;
      if (data) setSignals(data);
    } catch (error: any) {
      console.error('Error fetching signals:', error);
    }
  }

  async function fetchAlerts() {
    try {
      const { data, error } = await supabase.functions.invoke('ema-get-alerts');
      if (error) throw error;
      if (data) setAlerts(data);
    } catch (error: any) {
      console.error('Error fetching alerts:', error);
    }
  }

  useEffect(() => {
    fetchState();
    fetchSignals();
    fetchAlerts();
    const id = setInterval(() => {
      fetchState();
      fetchSignals();
      fetchAlerts();
    }, 30_000);
    return () => clearInterval(id);
  }, []);

  const lastSignals = useMemo(() => signals.filter((s) => s.status === 'SIGNAL').slice(0, 5), [signals]);

  async function toggleMonitor(run: boolean) {
    setLoading(true);
    try {
      const funcName = run ? 'ema-monitor-start' : 'ema-monitor-stop';
      const { error } = await supabase.functions.invoke(funcName);
      if (error) throw error;
      await fetchState();
      toast.success(run ? 'Monitor started' : 'Monitor stopped');
    } catch (error: any) {
      toast.error(error.message || 'Failed to toggle monitor');
    } finally {
      setLoading(false);
    }
  }

  async function markAlertAsRead(id: string) {
    try {
      const { error } = await supabase.functions.invoke('ema-mark-alert-read', { body: { id } });
      if (error) throw error;
      await fetchAlerts();
    } catch (error: any) {
      toast.error(error.message || 'Failed to mark alert as read');
    }
  }

  async function clearAllAlerts() {
    try {
      const { error } = await supabase.functions.invoke('ema-clear-alerts');
      if (error) throw error;
      await fetchAlerts();
      toast.success('All alerts cleared');
    } catch (error: any) {
      toast.error(error.message || 'Failed to clear alerts');
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-6">
      <MonitoringToggle
        isRunning={state.isRunning}
        onToggle={toggleMonitor}
        lastScanTime={state.lastScanTime}
        signalsCount={state.signalsCount}
        alertsCount={state.alertsCount}
      />

      <div>
        <h3 className="text-xl font-semibold mb-3">Pairs</h3>
        <PairsMonitor pairs={state.pairs} signals={signals} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xl font-semibold">Latest Signals</h3>
          {lastSignals.length === 0 ? (
            <div className="text-gray-500 text-sm">No signals yet. Start the monitor.</div>
          ) : (
            lastSignals.map((s, idx) => (
              <SignalCard
                key={idx}
                signal={{
                  pair: s.pair,
                  direction: (s.direction as 'BUY' | 'SELL') || 'BUY',
                  entryPrice: Number(s.entry_price || 0),
                  stopLoss: Number(s.stop_loss || 0),
                  takeProfit1: Number(s.take_profit_1 || 0),
                  takeProfit2: Number(s.take_profit_2 || 0),
                  signalType: s.signal_type || 'momentum',
                  confidence: s.confidence || 'medium',
                  explanation: s.explanation || '',
                  createdAt: s.created_at || new Date().toISOString(),
                }}
              />
            ))
          )}
        </div>
        <div>
          <RecentAlerts 
            alerts={alerts.map(a => ({
              id: a.id,
              pair: a.pair,
              type: a.type,
              message: a.message,
              read: a.read,
              created_at: a.created_at,
            }))} 
            onMarkAsRead={markAlertAsRead} 
            onClearAll={clearAllAlerts} 
          />
        </div>
      </div>

      {loading && <div className="fixed bottom-4 right-4 bg-black text-white text-sm px-3 py-2 rounded">Processing...</div>}
    </div>
  );
}
