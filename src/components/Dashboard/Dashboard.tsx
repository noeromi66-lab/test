import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { ImprovedSignalCard } from './ImprovedSignalCard';
import { Search, Award, Brain, Clock, BookOpen } from 'lucide-react';
import { scanAllMarkets } from '../../services/marketScanner';
import { AIMarketIntelligence } from '../MarketIntelligence/AIMarketIntelligence';
import { History } from '../History/History';
import { Logo } from '../Logo';
import UserProfileMenu from '../UserProfileMenu';
import { Button } from '../ui/button';
import TradeHistorySheet from '../TradeHistorySheet';
import { CountdownTimer } from '../CountdownTimer';

// Define interfaces for data structures
interface Signal {
  id: string;
  strategy_id: string;
  market_id: string;
  signal: 'BUY' | 'SELL' | 'HOLD';
  confidence: number | null;
  entry_price: number | null;
  take_profit: number | null;
  stop_loss: number | null;
  risk_reward_ratio: string | null;
  timeframe: string | null;
  reasoning: string | null;
  criteria_met: string[];
  checklist_score: string | null;
  confluence_score?: string | null;
  created_at: string;
}

interface Strategy {
  id: string;
  name: string;
  strategy_type: string;
}

interface Market {
  id: string;
  symbol: string;
}

export function Dashboard() {
  const { user, profile, signOut } = useAuth();
  const [signals, setSignals] = useState<Signal[]>([]);
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [markets, setMarkets] = useState<Market[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [currentTab, setCurrentTab] = useState<'signals' | 'intelligence' | 'history'>('signals');
  const [liveTradingEnabled, setLiveTradingEnabled] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const pricingSectionRef = useRef<HTMLDivElement>(null);

  // Fetch data and subscribe to updates
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    const subscription = supabase
      .channel('signals_updates')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'signals' }, () => fetchData())
      .subscribe();
    return () => {
      clearInterval(interval);
      subscription.unsubscribe();
    };
  }, []);

  // Fetch initial data
  const fetchData = async () => {
    try {
      const [signalsRes, strategiesRes, marketsRes] = await Promise.all([
        supabase.from('signals').select('*').eq('status', 'ACTIVE').order('created_at', { ascending: false }).limit(20),
        supabase.from('strategies').select('*'),
        supabase.from('markets').select('*'),
      ]);
      if (signalsRes.data) setSignals(signalsRes.data);
      if (strategiesRes.data) setStrategies(strategiesRes.data);
      if (marketsRes.data) setMarkets(marketsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Scan markets for new signals
  const handleScanMarkets = async () => {
    if (!profile?.id) return;
    setScanning(true);
    try {
      const result = await scanAllMarkets(profile.id);
      if (result.success) {
        await fetchData();
        if (result.signals.length === 0) {
          alert('Scan complete! No high-confidence signals found.');
        }
      } else {
        alert(`Scan Error: ${result.error || 'Failed to scan markets.'}`);
      }
    } catch (error) {
      alert('An error occurred while scanning markets.');
    } finally {
      setScanning(false);
    }
  };

  const getStrategyName = (id: string) => strategies.find(s => s.id === id)?.name || 'Unknown';
  const getStrategyType = (id: string) => strategies.find(s => s.id === id)?.strategy_type || 'UNKNOWN';
  const getMarketSymbol = (id: string) => markets.find(m => m.id === id)?.symbol || 'UNKNOWN';

  if (loading) return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <header className="bg-slate-900/80 backdrop-blur-xl shadow-lg border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Logo />
          <div className="flex items-center gap-2">
            <Link to="/blog">
              <Button variant="secondary" size="icon" className="hover:bg-primary/10">
                <BookOpen className="w-5 h-5" />
              </Button>
            </Link>
            <TradeHistorySheet unreadCount={unreadNotifications} onOpen={() => setUnreadNotifications(0)} />
            {user && (
              <UserProfileMenu
                session={{ user }}
                onSignOut={signOut}
                liveTradingEnabled={liveTradingEnabled}
                onLiveTradingToggle={setLiveTradingEnabled}
              />
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="border-b border-slate-800 mb-8">
          <div className="flex items-center gap-8">
            <TabButton name="signals" currentTab={currentTab} setCurrentTab={setCurrentTab}>Trading Signals</TabButton>
            <TabButton name="intelligence" currentTab={currentTab} setCurrentTab={setCurrentTab}>AI Market Intelligence</TabButton>
            <TabButton name="history" currentTab={currentTab} setCurrentTab={setCurrentTab}>History</TabButton>
          </div>
        </div>

        {currentTab === 'signals' && (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Active Signals</h2>
              <Button onClick={handleScanMarkets} disabled={scanning}>
                {scanning ? 'Scanning...' : 'Scan Market'}
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {signals.map(signal => (
                <ImprovedSignalCard
                  key={signal.id}
                  strategyName={getStrategyName(signal.strategy_id)}
                  strategyType={getStrategyType(signal.strategy_id)}
                  signal={signal.signal}
                  confidence={signal.confidence}
                  entry={signal.entry_price}
                  takeProfit={signal.take_profit}
                  stopLoss={signal.stop_loss}
                  riskReward={signal.risk_reward_ratio}
                  timeframe={signal.timeframe}
                  reasoning={signal.reasoning}
                  criteriaMet={signal.criteria_met}
                  marketSymbol={getMarketSymbol(signal.market_id)}
                  timestamp={signal.created_at}
                />
              ))}
            </div>
          </>
        )}

        {currentTab === 'intelligence' && <AIMarketIntelligence />}
        {currentTab === 'history' && <History />}

        <div ref={pricingSectionRef} className="px-4 max-w-7xl mx-auto w-full mt-8 space-y-4">
          <div className="text-center space-y-2">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold bg-gradient-gold bg-clip-text text-transparent">
              Upgrade Your Trading
            </h2>
            <p className="text-muted-foreground">Choose the plan that fits your trading style</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <PricingCard
              plan="Novice"
              price="Free"
              description="For life"
              features={['10 valid signals per day', 'HOLD signals don\'t count', 'Basic analysis']}
              isCurrent={profile?.subscription_tier === 'NOVICE'}
            />
            <PricingCard
              plan="Student"
              price="€9"
              originalPrice="€49"
              description="Save 82% • Hurry!"
              features={['Unlimited signals', 'Advanced analysis', 'NDX & DJI unlocked', 'Most lucrative pairs']}
              isCurrent={profile?.subscription_tier === 'STUDENT'}
              isPopular
            />
            <PricingCard
              plan="Trader"
              price="€29"
              originalPrice="€149"
              description="Save 81% • Hurry!"
              features={['Everything in Student', 'All trading pairs', 'Real-time automated trading', 'Live data analysis every second', 'Email & SMS notifications', 'Auto-notify on 90%+ score signals']}
              isCurrent={profile?.subscription_tier === 'TRADER'}
            />
          </div>
        </div>
        <Footer />
      </main>
    </div>
  );
}

const TabButton = ({ name, currentTab, setCurrentTab, children }) => (
  <button
    onClick={() => setCurrentTab(name)}
    className={`py-4 font-semibold transition-colors relative ${
      currentTab === name ? 'text-white' : 'text-slate-400 hover:text-white'
    }`}
  >
    {children}
    {currentTab === name && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-400 rounded-full" />}
  </button>
);

const PricingCard = ({ plan, price, originalPrice, description, features, isCurrent, isPopular }) => (
  <div className={`bg-card border rounded-lg p-6 space-y-4 relative ${isCurrent ? 'border-primary' : 'border-border'}`}>
    {isPopular && !isCurrent && (
      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
        <span className="bg-gradient-gold text-black text-xs font-bold px-3 py-1 rounded-full">POPULAR</span>
      </div>
    )}
    <h3 className="text-xl font-bold">{plan}</h3>
    <div>
      {originalPrice && <span className="text-xl line-through text-muted-foreground">{originalPrice}</span>}
      <span className="text-3xl font-bold bg-gradient-gold bg-clip-text text-transparent ml-2">{price}</span>
    </div>
    <p className="text-sm text-red-400 font-medium">{description}</p>
    {plan !== 'Novice' && <CountdownTimer />}
    <ul className="space-y-3 text-sm">
      {features.map((feature, i) => (
        <li key={i} className="flex items-start gap-2">
          <span className="text-primary mt-0.5">✓</span>
          <span>{feature}</span>
        </li>
      ))}
    </ul>
    <Button variant={isCurrent ? 'outline' : 'default'} className="w-full">
      {isCurrent ? 'Current Plan' : 'Upgrade Now'}
    </Button>
  </div>
);

const Footer = () => (
  <footer className="px-4 max-w-7xl mx-auto w-full text-center space-y-3 pt-6 mt-6 border-t border-border">
    <div className="max-w-3xl mx-auto space-y-2">
      <h3 className="text-sm font-semibold bg-gradient-gold bg-clip-text text-transparent">
        ICT & Smart Money Concepts: The Excellence of Institutional Trading
      </h3>
      <p className="text-xs text-muted-foreground leading-relaxed">
        ICT and SMC strategies represent the pinnacle of modern technical analysis, giving you access to institutional zones and market manipulations.
      </p>
    </div>
    <div className="text-[10px] text-muted-foreground/60 pt-2">
      Copyright © Kopycat 2025. All rights reserved.
    </div>
  </footer>
);