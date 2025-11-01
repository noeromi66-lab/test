import { formatInTimeZone } from "date-fns-tz";

/**
 * Central CET time source for the entire application
 * DO NOT use Date.now(), Date.getUTCHours(), or any other time source
 * This ensures consistent time across frontend and backend
 */

export const getCETTime = () => {
  const now = new Date();
  return {
    hour: parseInt(formatInTimeZone(now, "Europe/Paris", "H")),
    minute: parseInt(formatInTimeZone(now, "Europe/Paris", "m")),
    day: parseInt(formatInTimeZone(now, "Europe/Paris", "i")), // 0=Sunday, 1=Monday, ..., 6=Saturday
    formatted: formatInTimeZone(now, "Europe/Paris", "HH:mm:ss"),
    date: formatInTimeZone(now, "Europe/Paris", "yyyy-MM-dd"),
    fullDate: formatInTimeZone(now, "Europe/Paris", "EEE, MMM d"),
  };
};

export interface SessionWindows {
  isWeekend: boolean;
  londonKillzone: boolean;
  nycKillzone: boolean;
  asianAnalysis: boolean;
  currentSession: 'LONDON' | 'NYC' | 'ASIAN' | null;
}

/**
 * Get current CET-based session windows
 * London Killzone: 07:00-11:00 CET
 * NYC Killzone: 14:00-17:00 CET
 * Asian Analysis: 05:00-07:00 CET (analyzes prior Asian sweeps)
 */
export const getCETSessionWindows = (): SessionWindows => {
  const cet = getCETTime();
  
  // Weekend check
  if (cet.day === 0 || cet.day === 6) {
    return { 
      isWeekend: true, 
      londonKillzone: false, 
      nycKillzone: false, 
      asianAnalysis: false,
      currentSession: null
    };
  }
  
  const londonKillzone = cet.hour >= 7 && cet.hour < 11;
  const nycKillzone = cet.hour >= 14 && cet.hour < 17;
  const asianAnalysis = cet.hour >= 5 && cet.hour < 7;
  
  let currentSession: 'LONDON' | 'NYC' | 'ASIAN' | null = null;
  if (londonKillzone) currentSession = 'LONDON';
  else if (nycKillzone) currentSession = 'NYC';
  else if (asianAnalysis) currentSession = 'ASIAN';
  
  return {
    isWeekend: false,
    londonKillzone,
    nycKillzone,
    asianAnalysis,
    currentSession
  };
};
