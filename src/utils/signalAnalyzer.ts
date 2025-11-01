import { supabase } from '../lib/supabase';

export async function triggerSignalAnalysis(
  userId: string,
  marketSymbol: string,
  strategyType: 'EQUILIBRIUM' | 'ASIAN_SESSION' | 'PROP_FIRM'
) {
  try {
    const { data, error } = await supabase.functions.invoke('analyze-signals', {
      body: {
        userId,
        marketSymbol,
        strategyType,
      },
    });

    if (error) {
      console.error('Error invoking signal analysis:', error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error('Error triggering signal analysis:', error);
    return { success: false, error };
  }
}

export async function fetchActiveSignals(userId: string) {
  const { data, error } = await supabase
    .from('signals')
    .select(`
      *,
      strategy:strategies(*),
      market:markets(*)
    `)
    .eq('user_id', userId)
    .eq('status', 'ACTIVE')
    .order('created_at', { ascending: false })
    .limit(10);

  if (error) {
    console.error('Error fetching signals:', error);
    return [];
  }

  return data || [];
}

export async function updateSignalStatus(signalId: string, status: 'ACTIVE' | 'EXPIRED' | 'CLOSED') {
  const { error } = await supabase
    .from('signals')
    .update({ status })
    .eq('id', signalId);

  if (error) {
    console.error('Error updating signal status:', error);
    return false;
  }

  return true;
}

export async function recordSignalOutcome(
  signalId: string,
  userId: string,
  outcome: {
    was_taken: boolean;
    outcome: 'WIN' | 'LOSS' | 'BREAKEVEN' | 'PENDING';
    pnl_amount?: number;
    pnl_percent?: number;
    exit_price?: number;
    exit_time?: string;
    notes?: string;
  }
) {
  const { error } = await supabase.from('signal_outcomes').insert({
    signal_id: signalId,
    user_id: userId,
    ...outcome,
  });

  if (error) {
    console.error('Error recording signal outcome:', error);
    return false;
  }

  return true;
}
