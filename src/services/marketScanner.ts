import { supabase } from '../lib/supabase';

export interface ScanResult {
  success: boolean;
  signals: any[];
  error?: string;
}

export async function scanAllMarkets(userId: string): Promise<ScanResult> {
  try {
    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/scan-markets`;

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to scan markets');
    }

    const data = await response.json();
    return {
      success: true,
      signals: data.signals || [],
    };
  } catch (error) {
    console.error('Market scan error:', error);
    return {
      success: false,
      signals: [],
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

export async function fetchRankedSignals(userId: string) {
  try {
    const { data: signals, error } = await supabase
      .from('signals')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'ACTIVE')
      .order('confidence', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) {
      console.error('Error fetching ranked signals:', error);
      return [];
    }

    return signals || [];
  } catch (error) {
    console.error('Error fetching ranked signals:', error);
    return [];
  }
}

export function calculateSignalGrade(confidence: number | null): string {
  if (confidence === null) return 'N/A';
  if (confidence >= 90) return 'A+';
  if (confidence >= 80) return 'A';
  if (confidence >= 70) return 'B';
  if (confidence >= 60) return 'C';
  return 'D';
}

export function getGradeColor(grade: string): string {
  switch (grade) {
    case 'A+':
      return 'bg-gradient-to-r from-green-500 to-emerald-600';
    case 'A':
      return 'bg-gradient-to-r from-green-400 to-green-500';
    case 'B':
      return 'bg-gradient-to-r from-blue-400 to-blue-500';
    case 'C':
      return 'bg-gradient-to-r from-yellow-400 to-amber-500';
    default:
      return 'bg-gradient-to-r from-gray-400 to-gray-500';
  }
}
