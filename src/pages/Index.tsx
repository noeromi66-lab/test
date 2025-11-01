import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { toast as sonnerToast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Session } from "@supabase/supabase-js";
import PriceDisplay from "@/components/PriceDisplay";
import SignalCard from "@/components/SignalCard";
import CandlestickChart from "@/components/CandlestickChart";
import PairSelector, { TRADING_PAIRS, TradingPair } from "@/components/PairSelector";
import UserProfileMenu from "@/components/UserProfileMenu";
import KillzoneCountdown from "@/components/KillzoneCountdown";
import TradeHistorySheet from "@/components/TradeHistorySheet";
import LiveClock from "@/components/LiveClock";
import { Logo } from "@/components/Logo";
import { SessionPanel } from "@/components/SessionPanel";
import { StrategyPanel } from "@/components/StrategyPanel";
import { SubStrategyPanel } from "@/components/SubStrategyPanel";
import { NotificationCard } from "@/components/NotificationCard";
import { SessionTimeline } from "@/components/SessionTimeline";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getCETTime, getCETSessionWindows } from "@/utils/cetTime";
import { Sparkles, RefreshCw, ChevronLeft, ChevronRight, BookOpen, Loader2, Target, TrendingUp } from "lucide-react";
import { CountdownTimer } from "@/components/CountdownTimer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SniperSignalCard } from "@/components/SniperSignalCard";
import { PremiumLiveToggle } from "@/components/PremiumLiveToggle";
import { PremiumAlertCards } from "@/components/PremiumAlertCards";

import { KillzoneStrategyPanel } from "@/components/KillzoneStrategyPanel";
import AsianSessionPanel from "@/components/AsianSessionPanel";
import useEmblaCarousel from "embla-carousel-react";
import { useLiveTrading } from "@/hooks/useLiveTrading";
import { useKillzoneTimer } from "@/hooks/useKillzoneTimer";
import { usePremiumTrading } from "@/hooks/usePremiumTrading";
interface Candle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  date: string;
}
interface SignalData {
  signal: 'BUY' | 'SELL' | 'HOLD';
  confidence: number;
  entryPrice: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
  reasoning: string;
  timeframe: string;
  timestamp: string;
  setupScore?: number;
  currentPrice?: number;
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
  monitoringActions?: {
    apiRefresh?: string;
    keyLevels?: Record<string, string>;
    nextSetupWindow?: string;
    alertTrigger?: string;
  };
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
const Index = () => {
  const navigate = useNavigate();
  const {
    toast
  } = useToast();
  const [session, setSession] = useState<Session | null>(null);
  const [selectedPair, setSelectedPair] = useState<string>('XAUUSD');
  const [timeframesData, setTimeframesData] = useState<any[]>([]);
  const [signal, setSignal] = useState<SignalData | null>(null);
  const [loading, setLoading] = useState(false);
  const [signalLoading, setSignalLoading] = useState(false);
  const [showMenu, setShowMenu] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [sniperSignal, setSniperSignal] = useState<any>(null);
  const [isGeneratingSniper, setIsGeneratingSniper] = useState(false);
  const [selectedSniperPair, setSelectedSniperPair] = useState('EURUSD');
  const [subscriptionTier, setSubscriptionTier] = useState<'novice' | 'student' | 'trader'>('novice');
  const [checkingSubscription, setCheckingSubscription] = useState(false);
  const [loadingCheckout, setLoadingCheckout] = useState<string | null>(null);
  const [killzoneActive, setKillzoneActive] = useState(false);
  const [dailyTradeCount, setDailyTradeCount] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [mssDetections, setMssDetections] = useState<any[]>([]);
  const [activeStrategy, setActiveStrategy] = useState<'SCALPER' | 'INTRADAY_BREAKOUT' | 'INTRADAY_REVERSAL' | 'INTRADAY_CONTINUATION'>('SCALPER');
  const [smsLog, setSmsLog] = useState<any[]>([]);
  const [currentCETHour, setCurrentCETHour] = useState(getCETTime().hour);
  const [isAsianSession, setIsAsianSession] = useState(false);
  const [isKillzoneActive, setIsKillzoneActive] = useState(false);
  const [currentSession, setCurrentSession] = useState<'LONDON' | 'NYC' | 'ASIAN' | null>(null);
  const [notificationModalData, setNotificationModalData] = useState<any>(null);
  const pricingSectionRef = useRef<HTMLDivElement>(null);
  const currentPair = TRADING_PAIRS.find(p => p.symbol === selectedPair) || TRADING_PAIRS[0];
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: 'center'
  });

  // Live Trading hook
  const {
    isActive: liveTradingActive,
    setIsActive: setLiveTradingActive,
    selectedPairs: liveTradingPairs,
    handlePairToggle: handleLiveTradingPairToggle,
    isLoading: liveTradingLoading
  } = useLiveTrading(selectedPair);

  // Killzone timer hook
  const { timeDisplay, isActive: killzoneTimerActive } = useKillzoneTimer();

  // Premium AI Trading hook
  const {
    isEnabled: premiumEnabled,
    tradesThisWeek: premiumTradesThisWeek,
    maxTradesPerWeek: premiumMaxTrades,
    alertCards: premiumAlertCards,
    premiumTrades,
    toggleLiveTrading: togglePremiumTrading
  } = usePremiumTrading(session?.user?.id);

  // Update time-based states every minute using CET time
  useEffect(() => {
    const updateTimeBasedStates = () => {
      const cet = getCETTime();
      const sessions = getCETSessionWindows();
      
      setCurrentCETHour(cet.hour);
      setIsAsianSession(sessions.asianAnalysis && !sessions.isWeekend);
      setIsKillzoneActive((sessions.londonKillzone || sessions.nycKillzone) && !sessions.isWeekend);
      setCurrentSession(sessions.currentSession);
    };

    updateTimeBasedStates();
    const interval = setInterval(updateTimeBasedStates, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  // Fetch daily trade count from profiles
  const fetchDailyTradeCount = async () => {
    if (!session?.user?.id) return;
    
    try {
      // First reset counts if needed
      await supabase.rpc('reset_daily_trade_counts');
      
      // Then fetch current count
      const { data } = await supabase
        .from('profiles')
        .select('daily_trade_count, last_trade_date')
        .eq('id', session.user.id)
        .single();
      
      setDailyTradeCount(data?.daily_trade_count || 0);
    } catch (error) {
      console.error('Error fetching trade count:', error);
    }
  };

  // Fetch SMS alerts from database
  const fetchSMSAlerts = async () => {
    if (!session?.user?.id) return;
    
    try {
      const { data, error } = await supabase
        .from('sms_alerts')
        .select('*')
        .eq('user_id', session.user.id)
        .eq('pair_symbol', selectedPair)
        .order('created_at', { ascending: false })
        .limit(20);
      
      if (error) throw error;
      setSmsLog(data || []);
    } catch (error) {
      console.error('Error fetching SMS alerts:', error);
    }
  };

  // Check subscription status
  const checkSubscription = async () => {
    if (!session) return;
    
    try {
      setCheckingSubscription(true);
      const { data, error } = await supabase.functions.invoke('check-subscription');
      
      if (error) throw error;
      
      if (data) {
        setSubscriptionTier(data.tier || 'novice');
      }
      
      // Fetch trade count after checking subscription
      await fetchDailyTradeCount();
    } catch (error) {
      console.error('Error checking subscription:', error);
    } finally {
      setCheckingSubscription(false);
    }
  };

  // Check authentication
  useEffect(() => {
    supabase.auth.getSession().then(({
      data: {
        session
      }
    }) => {
      setSession(session);
      if (!session) {
        navigate("/auth");
      } else {
        checkSubscription();
      }
    });
    const {
      data: {
        subscription
      }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session) {
        navigate("/auth");
      }
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  // Handle Stripe checkout return
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const success = params.get('success');
    const canceled = params.get('canceled');

    if (success === 'true') {
      toast({
        title: "Subscription successful!",
        description: "Welcome to your new plan. Checking your subscription status...",
      });
      checkSubscription();
      // Clean up URL
      window.history.replaceState({}, '', '/');
    } else if (canceled === 'true') {
      toast({
        title: "Checkout canceled",
        description: "You can upgrade anytime from the pricing section.",
        variant: "destructive",
      });
      // Clean up URL
      window.history.replaceState({}, '', '/');
    }
  }, []);

  const fetchCandles = async (pairSymbol: string) => {
    const pair = TRADING_PAIRS.find(p => p.symbol === pairSymbol) || TRADING_PAIRS[0];
    try {
      setLoading(true);
      setSignal(null); // Clear previous signal
      console.log(`Fetching all timeframes for ${pair.symbol}...`);
      const {
        data,
        error
      } = await supabase.functions.invoke('get-candles', {
        body: {
          ticker: pair.ticker
        }
      });
      if (error) {
        console.error('Edge function error:', error);
        throw error;
      }
      if (!data || !data.timeframesData) {
        throw new Error('Invalid response from candle fetcher');
      }
      const timeframesWithData = data.timeframesData.filter((tf: any) => tf.candles && tf.candles.length > 0);
      if (timeframesWithData.length === 0) {
        throw new Error('No market data available for this trading pair. Please try another pair or refresh later.');
      }
      console.log('All timeframes received:', timeframesWithData.length);
      setTimeframesData(timeframesWithData);

      // Warn if limited data
      if (timeframesWithData.length < 4) {
        toast({
          title: "Limited Data Available",
          description: `Only ${timeframesWithData.length} timeframes loaded. Analysis may be limited.`,
          variant: "default"
        });
      } else {
        toast({
          title: "Market Data Loaded",
          description: `Successfully loaded ${timeframesWithData.length} timeframes`
        });
      }
    } catch (error) {
      console.error('Error fetching candles:', error);
      setTimeframesData([]);
      toast({
        title: "Error Loading Market Data",
        description: error instanceof Error ? error.message : 'Failed to fetch market data',
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  // Fetch MSS detections for current user
  const fetchMSSDetections = async () => {
    if (!session?.user?.id) return;
    
    try {
      const { data, error } = await supabase
        .from('mss_detections')
        .select('*')
        .eq('user_id', session.user.id)
        .eq('pair_symbol', selectedPair)
        .order('mss_detected_at', { ascending: false })
        .limit(5);
      
      if (error) throw error;
      setMssDetections(data || []);
    } catch (error) {
      console.error('Error fetching MSS detections:', error);
    }
  };

  useEffect(() => {
    if (session?.user?.id) {
      fetchMSSDetections();
      const interval = setInterval(fetchMSSDetections, 30000); // Refresh every 30s
      return () => clearInterval(interval);
    }
  }, [session?.user?.id, selectedPair]);

  // Fetch SMS alerts and set up real-time subscription
  useEffect(() => {
    if (!session?.user?.id) return;

    // Initial fetch
    fetchSMSAlerts();

    // Set up real-time subscription for sms_alerts
    const channel = supabase
      .channel('sms_alerts_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'sms_alerts',
          filter: `user_id=eq.${session.user.id}`
        },
        (payload) => {
          console.log('SMS alert change detected:', payload);
          fetchSMSAlerts();
        }
      )
      .subscribe();

    // Refresh every 30 seconds as backup
    const interval = setInterval(fetchSMSAlerts, 30000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, [session?.user?.id, selectedPair]);

  const generateSniperSignal = async () => {
    setIsGeneratingSniper(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-liquidity-sniper-signal', {
        body: {
          pairs: selectedSniperPair ? [selectedSniperPair] : ['EUR/USD', 'GBP/USD', 'USD/JPY'],
          sessionFilter: false,
          minScore: 8
        }
      });

      if (error) {
        console.error('Edge function error:', error);
        throw error;
      }

      if (data?.success && data?.signal) {
        setSniperSignal(data.signal);
        if (data.signal.status === 'SIGNAL') {
          sonnerToast.success(`🎯 Signal found for ${data.signal.pair}!`);
        } else {
          sonnerToast.info(data.signal.reason || "No high-probability setups detected");
        }
      } else {
        throw new Error(data?.error || 'Failed to generate signal');
      }
    } catch (error: any) {
      console.error('Error generating sniper signal:', error);
      sonnerToast.error(error.message || "Failed to generate signal");
    } finally {
      setIsGeneratingSniper(false);
    }
  };

  const generateSignal = async () => {
    // Manual SCALPER analysis - no killzone restriction for manual use
    // Only check killzone for automatic intraday strategies, not manual scalper
    if (activeStrategy !== 'SCALPER' && !isKillzoneActive) {
      toast({
        title: "Outside Killzone Hours",
        description: "Intraday signals are only available during London (07:00-10:00 GMT) and NYC (13:00-16:00 GMT) Killzones.",
        variant: "destructive"
      });
      return;
    }

    if (timeframesData.length === 0) {
      toast({
        title: "No Data",
        description: "Please wait for market data to load",
        variant: "destructive"
      });
      return;
    }

    // Filter timeframes based on strategy
    let validTimeframes;
    if (activeStrategy === 'SCALPER') {
      // SCALPER: only M1, M5, M15
      validTimeframes = timeframesData.filter(tf => 
        ['M1', 'M5', 'M15'].includes(tf.timeframe) && 
        tf.candles && 
        tf.candles.length > 0
      );
    } else {
      // INTRADAY: only M15, M30, H1, H4
      validTimeframes = timeframesData.filter(tf => 
        ['M15', 'M30', 'H1', 'H4'].includes(tf.timeframe) && 
        tf.candles && 
        tf.candles.length > 0
      );
    }
    
    if (validTimeframes.length < 2) {
      toast({
        title: "Insufficient Data",
        description: `Only ${validTimeframes.length} required timeframes available. Need at least 2 for reliable analysis.`,
        variant: "destructive"
      });
      return;
    }
    
    try {
      setSignalLoading(true);
      console.log(`Generating ${activeStrategy} signal with`, validTimeframes.length, 'timeframes:', validTimeframes.map(tf => tf.timeframe).join(', '));
      const {
        data,
        error
      } = await supabase.functions.invoke('generate-signal', {
        body: {
          timeframesData: validTimeframes,
          symbol: currentPair.symbol,
          name: currentPair.name,
          strategyType: activeStrategy,
          userId: session?.user?.id
        }
      });
      if (error) {
        console.error('Edge function error:', error);
        throw error;
      }
      if (!data || typeof data !== 'object') {
        throw new Error('Invalid response from signal generator');
      }

      // Ensure all required fields have proper defaults
      const validatedData: SignalData = {
        signal: data.signal || 'HOLD',
        confidence: data.confidence || 0,
        entryPrice: data.entryPrice ?? null,
        stopLoss: data.stopLoss ?? null,
        takeProfit: data.takeProfit ?? null,
        reasoning: data.reasoning || 'No analysis available',
        timeframe: data.timeframe || 'N/A',
        timestamp: data.timestamp || new Date().toISOString(),
        setupScore: data.setupScore,
        currentPrice: data.currentPrice,
        recommended_monitoring_time: data.recommended_monitoring_time,
        next_actions: data.next_actions,
        profit_tips: data.profit_tips,
        monitoringActions: data.monitoringActions,
        ictAnalysis: data.ictAnalysis
      };
      console.log('Validated signal:', validatedData);
      setSignal(validatedData);

      // Save to history and sms_alerts (for ALL signals including HOLD)
      if (session?.user?.id) {
        try {
          // Save to trade_history (non-HOLD signals only)
          if (validatedData.signal !== 'HOLD') {
            const { error: insertError } = await supabase
              .from('trade_history')
              .insert({
                user_id: session.user.id,
                pair_symbol: currentPair.symbol,
                signal_type: validatedData.signal,
                entry_price: validatedData.entryPrice,
                stop_loss: validatedData.stopLoss,
                take_profit: validatedData.takeProfit,
                confidence: validatedData.confidence,
                reasoning: validatedData.reasoning,
                timeframe: validatedData.timeframe,
                ict_analysis: validatedData.ictAnalysis
              });

            if (insertError) throw insertError;
            
            // Update daily trade count for novice plan only
            if (subscriptionTier === 'novice') {
              const { error: updateError } = await supabase
                .from('profiles')
                .update({ 
                  daily_trade_count: dailyTradeCount + 1,
                  last_trade_date: new Date().toISOString().split('T')[0]
                })
                .eq('id', session.user.id);
                
              if (!updateError) {
                setDailyTradeCount(prev => prev + 1);
              }
            }
          }

          // Save to sms_alerts (ALL signals including HOLD)
          const { error: smsError } = await supabase
            .from('sms_alerts')
            .insert({
              user_id: session.user.id,
              alert_type: validatedData.signal,
              strategy_type: activeStrategy,
              pair_symbol: currentPair.symbol,
              message: `${validatedData.signal} signal on ${validatedData.timeframe} - Entry: ${validatedData.entryPrice || 'N/A'}`,
              confidence: validatedData.confidence,
              signal_direction: validatedData.signal,
              metadata: {
                timeframe: validatedData.timeframe,
                entry: validatedData.entryPrice,
                stopLoss: validatedData.stopLoss,
                takeProfit: validatedData.takeProfit,
                reasoning: validatedData.reasoning,
                setupScore: validatedData.setupScore,
                ictAnalysis: validatedData.ictAnalysis,
                session: currentSession
              }
            });

          if (smsError) throw smsError;
          
          setUnreadNotifications(prev => prev + 1);
        } catch (err) {
          console.error('Error saving signal:', err);
        }
      }

      // Add notification to SMS log for display tracking
      const notificationEntry = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        type: activeStrategy.toLowerCase().replace('_', ' '),
        message: `${validatedData.signal} signal detected on ${validatedData.timeframe} - Entry: ${validatedData.entryPrice || 'N/A'}`,
        pair: selectedPair
      };
      setSmsLog(prev => [notificationEntry, ...prev].slice(0, 10));

      toast({
        title: "Analysis Complete",
        description: `${validatedData.signal} signal on ${validatedData.timeframe} timeframe`
      });
    } catch (error) {
      console.error('Error generating signal:', error);
      setSignal(null);
      toast({
        title: "Error Generating Signal",
        description: error instanceof Error ? error.message : 'Failed to generate signal',
        variant: "destructive"
      });
    } finally {
      setSignalLoading(false);
    }
  };
  // Handle scroll to hide/show menu - only show at top
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Only show menu when at the very top of the page
      if (currentScrollY < 50) {
        setShowMenu(true);
      } else {
        setShowMenu(false);
      }
      setLastScrollY(currentScrollY);
    };
    window.addEventListener('scroll', handleScroll, {
      passive: true
    });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);
  useEffect(() => {
    fetchCandles(selectedPair);
  }, [selectedPair]);

  // Get M5 candles for price display
  const m5Data = timeframesData.find(tf => tf.timeframe === 'M5');
  const candles = m5Data?.candles || [];
  const currentPrice = candles[0]?.close || 0;
  const priceChange = candles.length > 1 ? candles[0].close - candles[1].close : 0;
  const priceChangePercent = candles.length > 1 ? priceChange / candles[1].close * 100 : 0;
  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  const scrollToPricing = () => {
    pricingSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLiveTradingToggle = (enabled: boolean) => {
    // Live trading available for everyone
    setLiveTradingActive(enabled);
  };

  if (!session) {
    return null; // Will redirect via useEffect
  }
  return <>
    {/* Profile Menu - Hides on scroll down */}
    <div style={{
      position: 'fixed',
      top: '1.5rem',
      right: '1.5rem',
      zIndex: 9999,
      transform: showMenu ? 'translateY(0)' : 'translateY(-120%)',
      opacity: showMenu ? 1 : 0,
      transition: 'transform 0.3s ease-in-out, opacity 0.3s ease-in-out'
    }}>
      <div className="flex items-center gap-2" id="hamburger-menu">
        <Link to="/blog">
          <Button 
            variant="secondary" 
            size="icon"
            id="blog-button"
            className="relative hover:bg-primary/10 hover:text-primary transition-colors"
          >
            <BookOpen className="w-5 h-5" />
          </Button>
        </Link>
        <TradeHistorySheet
          unreadCount={unreadNotifications} 
          onOpen={() => setUnreadNotifications(0)} 
        />
        <UserProfileMenu 
          session={session} 
          onSignOut={handleSignOut} 
          liveTradingEnabled={liveTradingActive} 
          onLiveTradingToggle={handleLiveTradingToggle} 
        />
      </div>
    </div>

    <div className="min-h-screen bg-gradient-dark">
      <div className="w-full mx-auto space-y-4">
        {/* Header */}
        <div className="px-4 max-w-7xl mx-auto w-full pt-4 space-y-4">
          <Logo />
          
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <PairSelector
              selected={selectedPair} 
              onSelect={setSelectedPair} 
              disabled={loading} 
              subscriptionTier={subscriptionTier}
              onUpgradeClick={scrollToPricing}
            />
            <Button variant="secondary" size="icon" onClick={() => fetchCandles(selectedPair)} disabled={loading} className="mt-0">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
          
          <Button
            onClick={() => navigate('/ema-strategy')}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <TrendingUp className="h-4 w-4" />
            <span className="hidden sm:inline">EMA</span>
          </Button>
          
          <Button
            onClick={() => navigate('/ict-strategy')}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Target className="h-4 w-4" />
            <span className="hidden sm:inline">ICT</span>
          </Button>
        </div>

          {/* Scalper Strategy */}
          <StrategyPanel 
            strategyType="SCALPER"
            confidence={activeStrategy === 'SCALPER' ? 85 : 0}
            timeframes={['M1', 'M5', 'M15']}
            enabled={activeStrategy === 'SCALPER'}
            isActive={activeStrategy === 'SCALPER' && signalLoading}
          />


          {/* Recent Alerts - replaced Live Notifications */}
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold">Recent Alerts</h3>
                {isKillzoneActive && (
                  <p className="text-xs text-muted-foreground mt-1">
                    🔴 Live scanner active • Monitoring {['EUR/USD', 'GBP/USD', 'XAU/USD'].join(', ')}
                  </p>
                )}
              </div>
              <Badge variant="secondary">{smsLog.filter(n => ['BREAKOUT', 'REVERSAL', 'CONTINUATION'].includes(n.alert_type)).length} alerts</Badge>
            </div>
            
            <ScrollArea className="h-[400px]">
              <div className="space-y-3">
                {smsLog.filter(n => ['BREAKOUT', 'REVERSAL', 'CONTINUATION'].includes(n.alert_type)).length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No intraday strategy alerts yet. Live scanner will populate this section automatically.
                  </p>
                ) : (
                  smsLog
                    .filter(n => ['BREAKOUT', 'REVERSAL', 'CONTINUATION'].includes(n.alert_type))
                    .slice(0, 1)
                    .map((notification) => (
                      <NotificationCard
                        key={notification.id}
                        type={notification.alert_type}
                        pair={notification.pair_symbol}
                        timeframe={notification.metadata?.timeframe || 'M15'}
                        session={notification.metadata?.session || currentSession || 'LONDON'}
                        direction={notification.metadata?.direction || 'BULLISH'}
                        state={notification.metadata?.state || 'pending'}
                        primaryLevel={notification.metadata?.price || 0}
                        indicatorCount={notification.metadata?.indicatorCount || 0}
                        timestamp={getCETTime().formatted}
                        metadata={notification.metadata}
                        onViewDetails={() => setNotificationModalData(notification)}
                      />
                    ))
                )}
              </div>
            </ScrollArea>

            {/* Stats Section - Enhanced UX/UI */}
            <div className="mt-4 pt-4 border-t border-border">
              <div className="grid grid-cols-4 gap-3">
                <div className="text-center p-3 rounded-lg bg-primary/5 border border-primary/10">
                  <div className="text-3xl font-bold bg-gradient-to-br from-primary to-primary/60 bg-clip-text text-transparent">
                    {smsLog.filter(n => ['BREAKOUT', 'REVERSAL', 'CONTINUATION'].includes(n.alert_type)).length}
                  </div>
                  <div className="text-xs font-medium text-muted-foreground mt-1">Total</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-green-500/5 border border-green-500/10">
                  <div className="text-3xl font-bold text-green-500">0</div>
                  <div className="text-xs font-medium text-muted-foreground mt-1">Wins</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-red-500/5 border border-red-500/10">
                  <div className="text-3xl font-bold text-red-500">0</div>
                  <div className="text-xs font-medium text-muted-foreground mt-1">Losses</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-amber-500/5 border border-amber-500/10">
                  <div className="text-3xl font-bold text-amber-500">0.0%</div>
                  <div className="text-xs font-medium text-muted-foreground mt-1">Win Rate</div>
                </div>
              </div>
            </div>
          </Card>

        </div>

        {/* Session Timeline */}
        <div className="px-4 max-w-7xl mx-auto w-full">
          <SessionTimeline />
        </div>

        {/* Price Display */}
        <div className="px-4 max-w-7xl mx-auto w-full">
          <PriceDisplay symbol={currentPair.symbol} name={currentPair.name} price={currentPrice} change={priceChange} changePercent={priceChangePercent} decimals={currentPair.decimals} />
        </div>

        {/* Chart */}
        <div className="px-4 max-w-7xl mx-auto w-full">
          <CandlestickChart candles={candles} timeframe="M5" />
        </div>

        {/* Signal Section */}
        <div className="px-4 max-w-7xl mx-auto w-full space-y-4">
          <Button 
            onClick={generateSniperSignal} 
            disabled={isGeneratingSniper || loading} 
            className="w-full bg-gradient-to-r from-primary to-purple-600 hover:opacity-90 text-white font-bold py-5 sm:py-6 shadow-glow transition-smooth" 
            size="lg"
          >
            {isGeneratingSniper ? <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Analyzing Markets...
              </> : <>
                <Target className="w-5 h-5 mr-2" />
                <span>Analyze Trade Setup</span>
              </>}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Multi-timeframe confluence analysis • Pending orders • 15-80 pips distance • STRATEGY
          </p>

          {/* Killzone Countdown */}
          <KillzoneCountdown onKillzoneActive={setKillzoneActive} />

          <SignalCard 
            signal={signal} 
            loading={signalLoading}
            onRefresh={generateSignal}
          />
        </div>

        {/* Sniper Signal Results */}
        <div className="px-4 max-w-7xl mx-auto w-full space-y-4">
          <SniperSignalCard 
            signal={sniperSignal} 
            isLoading={isGeneratingSniper}
            onRefresh={generateSniperSignal}
          />
        </div>

        {/* Premium AI Trading System Section */}
        <div className="px-4 max-w-7xl mx-auto w-full space-y-6 mt-12">
          <div className="text-center space-y-2 mb-6">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-primary via-purple-500 to-primary bg-clip-text text-transparent">
              Premium AI Trading System
            </h2>
            <p className="text-sm text-muted-foreground">
              ICT/SMC Pattern Recognition • 24/7 Live Monitoring • Score-Based Filtering (≥70/100)
            </p>
          </div>

          <PremiumAlertCards 
            cards={premiumAlertCards}
            breakoutCount={smsLog.filter(s => s.alert_type === 'BREAKOUT').length}
            reversalCount={smsLog.filter(s => s.alert_type === 'REVERSAL').length}
            continuationCount={smsLog.filter(s => s.alert_type === 'CONTINUATION').length}
            breakoutActive={smsLog.some(s => s.alert_type === 'BREAKOUT' && (s.metadata?.state === 'pending' || s.metadata?.state === 'progressed_to_reversal'))}
            reversalActive={smsLog.some(s => s.alert_type === 'REVERSAL' && (s.metadata?.state === 'awaiting_retest' || s.metadata?.state === 'retest_confirmed'))}
            continuationActive={smsLog.some(s => s.alert_type === 'CONTINUATION' && s.metadata?.state === 'ready')}
          />

          <KillzoneStrategyPanel />
          
          <AsianSessionPanel />
        </div>

        {/* Prop Firm Accounts Section */}
        <div className="px-4 max-w-7xl mx-auto w-full mt-8 space-y-4">
          <div className="text-center space-y-2">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold bg-gradient-gold bg-clip-text text-transparent">
              No Capital to Trade?
            </h2>
            <p className="text-muted-foreground">Review our funded accounts and start trading with professional capital</p>
          </div>

          <div className="relative">
            {/* Navigation Buttons */}
            <Button variant="outline" size="icon" className="absolute left-2 top-1/2 -translate-y-1/2 z-10 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background hover:scale-110 transition-all" onClick={() => emblaApi?.scrollPrev()}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <Button variant="outline" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 z-10 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background hover:scale-110 transition-all" onClick={() => emblaApi?.scrollNext()}>
              <ChevronRight className="w-5 h-5" />
            </Button>

            {/* Carousel */}
            <div className="overflow-hidden" ref={emblaRef}>
              <div className="flex gap-4">
                {[{
                  name: 'Ignition',
                  size: '$5K',
                  price: '100€',
                  description: 'Start your journey',
                  gradient: 'from-blue-500/20 to-cyan-500/20'
                }, {
                  name: 'Rising Star',
                  size: '$10K',
                  price: '200€',
                  description: 'Build momentum',
                  gradient: 'from-green-500/20 to-emerald-500/20'
                }, {
                  name: 'Momentum',
                  size: '$25K',
                  price: '500€',
                  description: 'Scale your trading',
                  gradient: 'from-purple-500/20 to-pink-500/20'
                }, {
                  name: 'Elite Trader',
                  size: '$50K',
                  price: '1,000€',
                  description: 'Professional level',
                  gradient: 'from-orange-500/20 to-red-500/20'
                }, {
                  name: 'Champion',
                  size: '$100K',
                  price: '2,000€',
                  description: 'Master trader',
                  gradient: 'from-yellow-500/20 to-amber-500/20'
                }].map(account => <div key={account.name} className="flex-[0_0_85%] sm:flex-[0_0_45%] lg:flex-[0_0_30%] min-w-0">
                    <div className={`relative bg-gradient-to-br ${account.gradient} border border-border rounded-xl p-6 hover:border-primary/50 transition-all hover:shadow-glow hover:scale-105 h-full backdrop-blur-sm`}>
                      <div className="absolute top-4 right-4">
                        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      </div>
                      
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <h3 className="text-xl font-bold bg-gradient-gold bg-clip-text text-transparent">
                            {account.name}
                          </h3>
                          <p className="text-xs text-muted-foreground">{account.description}</p>
                        </div>
                        
                        <div className="text-4xl font-bold text-foreground">
                          {account.size}
                        </div>
                        
                        <div className="pt-2 border-t border-border/50">
                          <div className="text-2xl font-bold bg-gradient-gold bg-clip-text text-transparent">
                            {account.price}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">One-time fee</p>
                        </div>
                        
                        <Button 
                          className="w-full bg-gradient-gold hover:opacity-90 text-black font-bold"
                          onClick={() => window.open('https://wa.me/66966731323', '_blank')}
                        >
                          Get Started
                        </Button>
                      </div>
                    </div>
                  </div>)}
              </div>
            </div>
          </div>

          {/* Carousel Indicators */}
          <div className="flex justify-center gap-2 pt-4">
            {[0, 1, 2, 3, 4].map(index => <button key={index} className="w-2 h-2 rounded-full bg-muted-foreground/30 hover:bg-primary/50 transition-colors" onClick={() => emblaApi?.scrollTo(index)} />)}
          </div>
        </div>

        {/* Pricing Plans Section */}
        <div ref={pricingSectionRef} className="px-4 max-w-7xl mx-auto w-full mt-8 space-y-4">
          <div className="text-center space-y-2">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold bg-gradient-gold bg-clip-text text-transparent">
              Upgrade Your Trading
            </h2>
            <p className="text-muted-foreground">Choose the plan that fits your trading style</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Novice Plan */}
            <div className="bg-card border border-border rounded-lg p-6 space-y-4">
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-foreground">Novice</h3>
                <div className="text-3xl font-bold bg-gradient-gold bg-clip-text text-transparent">
                  Free
                </div>
                <p className="text-sm text-muted-foreground">For life</p>
              </div>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span>10 valid signals per day</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-muted-foreground mt-0.5">•</span>
                  <span className="text-muted-foreground">HOLD signals don't count</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span>Basic analysis</span>
                </li>
              </ul>
              <Button variant="outline" className="w-full">Current Plan</Button>
            </div>

            {/* Student Plan */}
            <div className="bg-card border-2 border-primary rounded-lg p-6 space-y-4 relative">
              {subscriptionTier === 'student' && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                    YOUR PLAN
                  </span>
                </div>
              )}
              {subscriptionTier === 'novice' && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-gradient-gold text-black text-xs font-bold px-3 py-1 rounded-full">
                    POPULAR
                  </span>
                </div>
              )}
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-full px-3 py-1 mb-2">
                  <span className="text-xs font-bold text-red-400">LIMITED TIME</span>
                </div>
                <h3 className="text-xl font-bold text-foreground">Student</h3>
                <div className="flex items-center gap-2">
                  <span className="text-xl line-through text-muted-foreground">€49</span>
                 <div className="text-3xl font-bold bg-gradient-gold bg-clip-text text-transparent">
                   €9
                 </div>
               </div>
               <p className="text-sm text-red-400 font-medium">Save 82% • Hurry!</p>
               <CountdownTimer />
             </div>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span>Unlimited signals</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span>Advanced analysis</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span>NDX & DJI unlocked</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span className="text-muted-foreground">Most lucrative pairs</span>
                </li>
              </ul>
              <Button 
                className="w-full bg-gradient-gold hover:opacity-90 text-black font-bold"
                disabled={subscriptionTier === 'student' || checkingSubscription || loadingCheckout === 'student'}
                onClick={async () => {
                  setLoadingCheckout('student');
                  toast({
                    title: "Opening checkout...",
                    description: "Please wait while we prepare your checkout session",
                  });
                  try {
                    const { data, error } = await supabase.functions.invoke('create-checkout', {
                      body: { priceId: 'price_1SIqvkKretZpgmwEgXcbUxM5' }
                    });
                    if (error) throw error;
                    if (data?.url) {
                      window.open(data.url, '_blank');
                      toast({
                        title: "Checkout opened",
                        description: "Complete your purchase in the new tab",
                      });
                    }
                  } catch (error) {
                    console.error('Error creating checkout:', error);
                    toast({
                      title: "Error",
                      description: "Failed to start checkout process",
                      variant: "destructive",
                    });
                  } finally {
                    setLoadingCheckout(null);
                  }
                }}
              >
                {loadingCheckout === 'student' ? 'Loading...' : (subscriptionTier === 'student' ? 'Current Plan' : 'Upgrade Now')}
              </Button>
            </div>

            {/* Trader Plan */}
            <div className="bg-card border border-border rounded-lg p-6 space-y-4 relative">
              {subscriptionTier === 'trader' && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                    YOUR PLAN
                  </span>
                </div>
              )}
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-full px-3 py-1 mb-2">
                  <span className="text-xs font-bold text-red-400">LIMITED TIME</span>
                </div>
                <h3 className="text-xl font-bold text-foreground">Trader</h3>
                <div className="flex items-center gap-2">
                  <span className="text-xl line-through text-muted-foreground">€149</span>
                 <div className="text-3xl font-bold bg-gradient-gold bg-clip-text text-transparent">
                   €29
                 </div>
               </div>
               <p className="text-sm text-red-400 font-medium">Save 81% • Hurry!</p>
               <CountdownTimer />
             </div>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span>Everything in Student</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span>All trading pairs</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span>Real-time automated trading</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span>Live data analysis every second</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span>Email & SMS notifications</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-muted-foreground mt-0.5">•</span>
                  <span className="text-muted-foreground text-xs">Auto-notify on 90%+ score signals</span>
                </li>
              </ul>
              <Button 
                variant="outline" 
                className="w-full"
                disabled={subscriptionTier === 'trader' || checkingSubscription || loadingCheckout === 'trader'}
                onClick={async () => {
                  setLoadingCheckout('trader');
                  toast({
                    title: "Opening checkout...",
                    description: "Please wait while we prepare your checkout session",
                  });
                  try {
                    const { data, error } = await supabase.functions.invoke('create-checkout', {
                      body: { priceId: 'price_1SIqwDKretZpgmwE5SJDXRkU' }
                    });
                    if (error) throw error;
                    if (data?.url) {
                      window.open(data.url, '_blank');
                      toast({
                        title: "Checkout opened",
                        description: "Complete your purchase in the new tab",
                      });
                    }
                  } catch (error) {
                    console.error('Error creating checkout:', error);
                    toast({
                      title: "Error",
                      description: "Failed to start checkout process",
                      variant: "destructive",
                    });
                  } finally {
                    setLoadingCheckout(null);
                  }
                }}
              >
                {loadingCheckout === 'trader' ? 'Loading...' : (subscriptionTier === 'trader' ? 'Current Plan' : 'Upgrade Now')}
              </Button>
            </div>
          </div>
        </div>

        {/* Blog CTA Section */}
        <div className="px-4 max-w-7xl mx-auto w-full mt-6">
          <div className="p-4 rounded-lg bg-gradient-to-r from-primary/10 to-amber-500/10 border border-primary/30">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <h3 className="text-xl font-bold text-foreground mb-2">
                📚 Master Prop Trading with Our Blog
              </h3>
              <p className="text-sm text-muted-foreground">
                Expert guides, strategies, and insights to pass prop firm challenges
              </p>
            </div>
            <Link to="/blog">
              <Button size="lg" variant="secondary">
                <BookOpen className="w-4 h-4 mr-2" />
                Read Articles
              </Button>
            </Link>
          </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 max-w-7xl mx-auto w-full text-center space-y-3 pt-6 mt-6 border-t border-border">
          <div className="max-w-3xl mx-auto space-y-2">
            <h3 className="text-sm font-semibold bg-gradient-gold bg-clip-text text-transparent">
              ICT & Smart Money Concepts: The Excellence of Institutional Trading
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              ICT (Inner Circle Trader) and SMC (Smart Money Concepts) strategies represent the pinnacle of modern technical analysis. 
              These powerful methods, when applied precisely through our dashboard, give you access to institutional zones and 
              market manipulations that only professional traders exploit.
            </p>
            <p className="text-xs text-amber-400/90 font-medium">
              🛡️ Your safety remains our absolute priority: each signal incorporates rigorously calibrated stop-losses. 
              No compromise on protecting your capital.
            </p>
            <p className="text-xs text-muted-foreground/80 italic mt-3">
              These approaches are magnificent in their precision and remarkably effective. However, remember: 
              discipline, rigor, and responsibility are the pillars of your success. Trading carries risks. 
              These signals are decision-making tools - you remain the sole master of your trades.
            </p>
          </div>
          <div className="text-[10px] text-muted-foreground/60 pt-2">
            Copyright © Kopycat 2025. All rights reserved.
          </div>
        </div>
      </div>
    </div>
  </>;
};

export default Index;