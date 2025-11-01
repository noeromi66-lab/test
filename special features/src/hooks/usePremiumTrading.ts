import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export function usePremiumTrading(userId: string | undefined) {
  const { toast } = useToast();
  const [isEnabled, setIsEnabled] = useState(false);
  const [tradesThisWeek, setTradesThisWeek] = useState(0);
  const [maxTradesPerWeek, setMaxTradesPerWeek] = useState(10);
  const [alertCards, setAlertCards] = useState({
    breakout: { active: false, pairs: [], count: 0 },
    reversal: { active: false, pairs: [], count: 0 },
    continuation: { active: false, pairs: [], count: 0 }
  });
  const [premiumTrades, setPremiumTrades] = useState<any[]>([]);
  const [premiumAlerts, setPremiumAlerts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch live trading status
  const fetchStatus = async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from('live_trading_status')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setIsEnabled(data.enabled);
        setTradesThisWeek(data.trades_this_week);
        setMaxTradesPerWeek(data.max_trades_per_week);
      }
    } catch (error) {
      console.error('Error fetching premium status:', error);
    }
  };

  // Fetch alert cards
  const fetchAlertCards = async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from('alert_cards')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') return;

      if (data) {
        setAlertCards({
          breakout: {
            active: data.breakout_active,
            pairs: data.breakout_pairs || [],
            count: data.breakout_count
          },
          reversal: {
            active: data.reversal_active,
            pairs: data.reversal_pairs || [],
            count: data.reversal_count
          },
          continuation: {
            active: data.continuation_active,
            pairs: data.continuation_pairs || [],
            count: data.continuation_count
          }
        });
      }
    } catch (error) {
      console.error('Error fetching alert cards:', error);
    }
  };

  // Fetch premium trades
  const fetchTrades = async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from('premium_trades')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      setPremiumTrades(data || []);
    } catch (error) {
      console.error('Error fetching premium trades:', error);
    }
  };

  // Fetch premium alerts
  const fetchAlerts = async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from('premium_alerts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      setPremiumAlerts(data || []);
    } catch (error) {
      console.error('Error fetching premium alerts:', error);
    }
  };

  // Toggle live trading
  const toggleLiveTrading = async (enabled: boolean) => {
    if (!userId) return;

    setIsLoading(true);
    try {
      // Get user email from profiles
      const { data: profileData } = await supabase
        .from('profiles')
        .select('email')
        .eq('id', userId)
        .single();

      const { error } = await supabase
        .from('live_trading_status')
        .upsert({
          user_id: userId,
          email: profileData?.email || '',
          enabled,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_id'
        });

      if (error) throw error;

      setIsEnabled(enabled);
      toast({
        title: enabled ? 'Premium Live Trading Enabled' : 'Premium Live Trading Disabled',
        description: enabled
          ? 'System will now scan markets 24/7 for premium setups'
          : 'Live trading monitoring has been paused'
      });
    } catch (error) {
      console.error('Error toggling premium live trading:', error);
      toast({
        title: 'Error',
        description: 'Failed to update live trading status',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    if (userId) {
      fetchStatus();
      fetchAlertCards();
      fetchTrades();
      fetchAlerts();
    }
  }, [userId]);

  // Set up realtime subscriptions
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel('premium_updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'premium_trades',
          filter: `user_id=eq.${userId}`
        },
        () => fetchTrades()
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'premium_alerts',
          filter: `user_id=eq.${userId}`
        },
        () => fetchAlerts()
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'alert_cards',
          filter: `user_id=eq.${userId}`
        },
        () => fetchAlertCards()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  return {
    isEnabled,
    tradesThisWeek,
    maxTradesPerWeek,
    alertCards,
    premiumTrades,
    premiumAlerts,
    isLoading,
    toggleLiveTrading
  };
}
