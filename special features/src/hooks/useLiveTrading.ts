import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface LiveTradingHook {
  isActive: boolean;
  setIsActive: (active: boolean) => void;
  selectedPairs: string[];
  handlePairToggle: (pair: string) => void;
  isLoading: boolean;
}

export const useLiveTrading = (selectedPair: string): LiveTradingHook => {
  const [isActive, setIsActive] = useState(false);
  const [selectedPairs, setSelectedPairs] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load live trading state from database on mount
  useEffect(() => {
    const loadLiveTradingState = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setIsLoading(false);
          return;
        }

        const { data: profile, error } = await supabase
          .from('profiles')
          .select('live_trading_enabled, live_trading_pairs')
          .eq('id', user.id)
          .single();

        if (error) {
          console.error('Error loading live trading state:', error);
          setIsLoading(false);
          return;
        }

        if (profile) {
          setIsActive(profile.live_trading_enabled || false);
          setSelectedPairs(profile.live_trading_pairs || []);
        }
      } catch (error) {
        console.error('Error in loadLiveTradingState:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadLiveTradingState();
  }, []);

  // Save live trading state to database whenever it changes
  useEffect(() => {
    if (isLoading) return; // Don't save during initial load

    const saveLiveTradingState = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { error } = await supabase
          .from('profiles')
          .update({
            live_trading_enabled: isActive,
            live_trading_pairs: selectedPairs,
          })
          .eq('id', user.id);

        if (error) {
          console.error('Error saving live trading state:', error);
          toast.error('Failed to save live trading settings');
        } else {
          console.log('Live trading state saved:', { isActive, selectedPairs });
          if (isActive) {
            toast.success(`Live Trading activated. All strategies are now automatically scanning for setups across all pairs (EMA, ICT, Breakout, Reversal, Continuation, Killzone, Asian Session).`);
          } else {
            toast.info('Live Trading disabled');
          }
        }
      } catch (error) {
        console.error('Error in saveLiveTradingState:', error);
      }
    };

    saveLiveTradingState();
  }, [isActive, selectedPairs, isLoading]);

  const handlePairToggle = useCallback((pair: string) => {
    setSelectedPairs(prev => {
      const isSelected = prev.includes(pair);
      if (isSelected) {
        return prev.filter(p => p !== pair);
      } else {
        if (prev.length >= 3) {
          toast.error('Maximum 3 pairs allowed for live trading');
          return prev;
        }
        return [...prev, pair];
      }
    });
  }, []);

  return {
    isActive,
    setIsActive,
    selectedPairs,
    handlePairToggle,
    isLoading,
  };
};
