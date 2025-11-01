export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      alert_cards: {
        Row: {
          breakout_active: boolean | null
          breakout_count: number | null
          breakout_last_update: string | null
          breakout_pairs: string[] | null
          continuation_active: boolean | null
          continuation_count: number | null
          continuation_last_update: string | null
          continuation_pairs: string[] | null
          reversal_active: boolean | null
          reversal_count: number | null
          reversal_last_update: string | null
          reversal_pairs: string[] | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          breakout_active?: boolean | null
          breakout_count?: number | null
          breakout_last_update?: string | null
          breakout_pairs?: string[] | null
          continuation_active?: boolean | null
          continuation_count?: number | null
          continuation_last_update?: string | null
          continuation_pairs?: string[] | null
          reversal_active?: boolean | null
          reversal_count?: number | null
          reversal_last_update?: string | null
          reversal_pairs?: string[] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          breakout_active?: boolean | null
          breakout_count?: number | null
          breakout_last_update?: string | null
          breakout_pairs?: string[] | null
          continuation_active?: boolean | null
          continuation_count?: number | null
          continuation_last_update?: string | null
          continuation_pairs?: string[] | null
          reversal_active?: boolean | null
          reversal_count?: number | null
          reversal_last_update?: string | null
          reversal_pairs?: string[] | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      asian_session_context: {
        Row: {
          asian_high: number
          asian_low: number
          created_at: string | null
          id: string
          pair_symbol: string
          session_date: string
        }
        Insert: {
          asian_high: number
          asian_low: number
          created_at?: string | null
          id?: string
          pair_symbol: string
          session_date: string
        }
        Update: {
          asian_high?: number
          asian_low?: number
          created_at?: string | null
          id?: string
          pair_symbol?: string
          session_date?: string
        }
        Relationships: []
      }
      asian_session_ranges: {
        Row: {
          asian_high: number
          asian_low: number
          asian_mid: number
          created_at: string | null
          id: string
          pair_symbol: string
          range_size: number
          trade_date: string
        }
        Insert: {
          asian_high: number
          asian_low: number
          asian_mid: number
          created_at?: string | null
          id?: string
          pair_symbol: string
          range_size: number
          trade_date: string
        }
        Update: {
          asian_high?: number
          asian_low?: number
          asian_mid?: number
          created_at?: string | null
          id?: string
          pair_symbol?: string
          range_size?: number
          trade_date?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          id: string
          ip_address: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      candles_cache: {
        Row: {
          candle_count: number
          created_at: string
          id: string
          is_complete: boolean
          last_full_at: string
          pair_symbol: string
          payload_jsonb: Json
          timeframe: string
          updated_at: string
        }
        Insert: {
          candle_count: number
          created_at?: string
          id?: string
          is_complete?: boolean
          last_full_at?: string
          pair_symbol: string
          payload_jsonb: Json
          timeframe: string
          updated_at?: string
        }
        Update: {
          candle_count?: number
          created_at?: string
          id?: string
          is_complete?: boolean
          last_full_at?: string
          pair_symbol?: string
          payload_jsonb?: Json
          timeframe?: string
          updated_at?: string
        }
        Relationships: []
      }
      data_pipeline_cache: {
        Row: {
          id: string
          is_complete: boolean
          metadata: Json | null
          pair: string
          quality: string
          timeframes_data: Json
          timestamp: string
        }
        Insert: {
          id: string
          is_complete: boolean
          metadata?: Json | null
          pair: string
          quality: string
          timeframes_data: Json
          timestamp?: string
        }
        Update: {
          id?: string
          is_complete?: boolean
          metadata?: Json | null
          pair?: string
          quality?: string
          timeframes_data?: Json
          timestamp?: string
        }
        Relationships: []
      }
      economic_news: {
        Row: {
          affected_pairs: string[]
          ai_interpretation: string | null
          ai_interpretation_updated_at: string | null
          country: string
          created_at: string | null
          description: string | null
          event_date: string
          event_name: string
          id: string
          impact: string
          raw_data: Json | null
        }
        Insert: {
          affected_pairs: string[]
          ai_interpretation?: string | null
          ai_interpretation_updated_at?: string | null
          country: string
          created_at?: string | null
          description?: string | null
          event_date: string
          event_name: string
          id?: string
          impact: string
          raw_data?: Json | null
        }
        Update: {
          affected_pairs?: string[]
          ai_interpretation?: string | null
          ai_interpretation_updated_at?: string | null
          country?: string
          created_at?: string | null
          description?: string | null
          event_date?: string
          event_name?: string
          id?: string
          impact?: string
          raw_data?: Json | null
        }
        Relationships: []
      }
      ema_alerts: {
        Row: {
          created_at: string | null
          id: string
          message: string
          pair: string
          read: boolean | null
          signal_id: string | null
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          message: string
          pair: string
          read?: boolean | null
          signal_id?: string | null
          type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          message?: string
          pair?: string
          read?: boolean | null
          signal_id?: string | null
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ema_alerts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      ema_monitoring_status: {
        Row: {
          alerts_count: number | null
          created_at: string | null
          email_notifications: boolean | null
          is_running: boolean | null
          last_scan_time: string | null
          pairs: string[] | null
          scan_interval: number | null
          signals_count: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          alerts_count?: number | null
          created_at?: string | null
          email_notifications?: boolean | null
          is_running?: boolean | null
          last_scan_time?: string | null
          pairs?: string[] | null
          scan_interval?: number | null
          signals_count?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          alerts_count?: number | null
          created_at?: string | null
          email_notifications?: boolean | null
          is_running?: boolean | null
          last_scan_time?: string | null
          pairs?: string[] | null
          scan_interval?: number | null
          signals_count?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ema_monitoring_status_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      ema_signals: {
        Row: {
          confidence: string | null
          created_at: string | null
          crossover_data: Json
          direction: string | null
          entry_price: number | null
          explanation: string
          id: string
          pair: string
          signal_type: string | null
          status: string
          stop_loss: number | null
          take_profit_1: number | null
          take_profit_2: number | null
          trend_data: Json
          user_id: string
        }
        Insert: {
          confidence?: string | null
          created_at?: string | null
          crossover_data: Json
          direction?: string | null
          entry_price?: number | null
          explanation: string
          id?: string
          pair: string
          signal_type?: string | null
          status: string
          stop_loss?: number | null
          take_profit_1?: number | null
          take_profit_2?: number | null
          trend_data: Json
          user_id: string
        }
        Update: {
          confidence?: string | null
          created_at?: string | null
          crossover_data?: Json
          direction?: string | null
          entry_price?: number | null
          explanation?: string
          id?: string
          pair?: string
          signal_type?: string | null
          status?: string
          stop_loss?: number | null
          take_profit_1?: number | null
          take_profit_2?: number | null
          trend_data?: Json
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ema_signals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      ict_alerts: {
        Row: {
          created_at: string | null
          id: string
          message: string
          pair: string
          priority: string
          read: boolean | null
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          message: string
          pair: string
          priority?: string
          read?: boolean | null
          type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          message?: string
          pair?: string
          priority?: string
          read?: boolean | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      ict_monitoring_status: {
        Row: {
          created_at: string | null
          is_monitoring: boolean | null
          last_scan_time: string | null
          monitored_pairs: string[] | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          is_monitoring?: boolean | null
          last_scan_time?: string | null
          monitored_pairs?: string[] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          is_monitoring?: boolean | null
          last_scan_time?: string | null
          monitored_pairs?: string[] | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      ict_signals: {
        Row: {
          alert_message: string
          confidence: string
          created_at: string | null
          direction: string
          entry_price: number
          explanation: string
          id: string
          market_structure: Json
          pair: string
          signal_type: string
          status: string
          stop_loss: number
          take_profit_1: number
          take_profit_2: number
          take_profit_3: number | null
          user_id: string
        }
        Insert: {
          alert_message: string
          confidence: string
          created_at?: string | null
          direction: string
          entry_price: number
          explanation: string
          id?: string
          market_structure?: Json
          pair: string
          signal_type: string
          status: string
          stop_loss: number
          take_profit_1: number
          take_profit_2: number
          take_profit_3?: number | null
          user_id: string
        }
        Update: {
          alert_message?: string
          confidence?: string
          created_at?: string | null
          direction?: string
          entry_price?: number
          explanation?: string
          id?: string
          market_structure?: Json
          pair?: string
          signal_type?: string
          status?: string
          stop_loss?: number
          take_profit_1?: number
          take_profit_2?: number
          take_profit_3?: number | null
          user_id?: string
        }
        Relationships: []
      }
      ict_zones: {
        Row: {
          created_at: string | null
          direction: string
          high: number
          id: string
          low: number
          pair: string
          status: string
          updated_at: string | null
          user_id: string
          zone_data: Json
          zone_type: string
        }
        Insert: {
          created_at?: string | null
          direction: string
          high: number
          id?: string
          low: number
          pair: string
          status?: string
          updated_at?: string | null
          user_id: string
          zone_data?: Json
          zone_type: string
        }
        Update: {
          created_at?: string | null
          direction?: string
          high?: number
          id?: string
          low?: number
          pair?: string
          status?: string
          updated_at?: string | null
          user_id?: string
          zone_data?: Json
          zone_type?: string
        }
        Relationships: []
      }
      live_trading_status: {
        Row: {
          created_at: string | null
          email: string
          email_notifications: boolean | null
          enabled: boolean | null
          last_scan: string | null
          max_trades_per_week: number | null
          pairs: string[] | null
          trades_this_week: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          email: string
          email_notifications?: boolean | null
          enabled?: boolean | null
          last_scan?: string | null
          max_trades_per_week?: number | null
          pairs?: string[] | null
          trades_this_week?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          email?: string
          email_notifications?: boolean | null
          enabled?: boolean | null
          last_scan?: string | null
          max_trades_per_week?: number | null
          pairs?: string[] | null
          trades_this_week?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      module_health_checks: {
        Row: {
          acceptance_rate: number | null
          id: string
          last_signal_timestamp: string | null
          metadata: Json | null
          module: string
          signals_last_12h: number | null
          status: string
          timestamp: string
          top_rejection_reasons: Json | null
        }
        Insert: {
          acceptance_rate?: number | null
          id?: string
          last_signal_timestamp?: string | null
          metadata?: Json | null
          module: string
          signals_last_12h?: number | null
          status: string
          timestamp?: string
          top_rejection_reasons?: Json | null
        }
        Update: {
          acceptance_rate?: number | null
          id?: string
          last_signal_timestamp?: string | null
          metadata?: Json | null
          module?: string
          signals_last_12h?: number | null
          status?: string
          timestamp?: string
          top_rejection_reasons?: Json | null
        }
        Relationships: []
      }
      mss_detections: {
        Row: {
          choch_confirmed: boolean | null
          choch_confirmed_at: string | null
          created_at: string
          direction: string
          id: string
          mss_detected_at: string
          pair_symbol: string
          price: number
          retest_confirmed: boolean | null
          retest_confirmed_at: string | null
          session: string
          timeframe: string
          trade_sent: boolean | null
          trade_sent_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          choch_confirmed?: boolean | null
          choch_confirmed_at?: string | null
          created_at?: string
          direction: string
          id?: string
          mss_detected_at?: string
          pair_symbol: string
          price: number
          retest_confirmed?: boolean | null
          retest_confirmed_at?: string | null
          session: string
          timeframe: string
          trade_sent?: boolean | null
          trade_sent_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          choch_confirmed?: boolean | null
          choch_confirmed_at?: string | null
          created_at?: string
          direction?: string
          id?: string
          mss_detected_at?: string
          pair_symbol?: string
          price?: number
          retest_confirmed?: boolean | null
          retest_confirmed_at?: string | null
          session?: string
          timeframe?: string
          trade_sent?: boolean | null
          trade_sent_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      multi_tf_alerts: {
        Row: {
          alert_sent_at: string | null
          confidence: number
          created_at: string | null
          id: string
          pair_symbol: string
          signal_type: string
          user_id: string
        }
        Insert: {
          alert_sent_at?: string | null
          confidence: number
          created_at?: string | null
          id?: string
          pair_symbol: string
          signal_type: string
          user_id: string
        }
        Update: {
          alert_sent_at?: string | null
          confidence?: number
          created_at?: string | null
          id?: string
          pair_symbol?: string
          signal_type?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          message: string
          read: boolean
          title: string
          trade_data: Json | null
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          read?: boolean
          title: string
          trade_data?: Json | null
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          read?: boolean
          title?: string
          trade_data?: Json | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      premium_alerts: {
        Row: {
          created_at: string | null
          id: string
          message: string
          pair: string
          read: boolean | null
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          message: string
          pair: string
          read?: boolean | null
          type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          message?: string
          pair?: string
          read?: boolean | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      premium_cron_logs: {
        Row: {
          breakouts_detected: number | null
          continuations_detected: number | null
          duration: number
          emails_sent: number | null
          errors: string[] | null
          id: string
          pairs_scanned: string[]
          reversals_detected: number | null
          success: boolean | null
          timestamp: string | null
          trades_generated: number | null
        }
        Insert: {
          breakouts_detected?: number | null
          continuations_detected?: number | null
          duration: number
          emails_sent?: number | null
          errors?: string[] | null
          id?: string
          pairs_scanned: string[]
          reversals_detected?: number | null
          success?: boolean | null
          timestamp?: string | null
          trades_generated?: number | null
        }
        Update: {
          breakouts_detected?: number | null
          continuations_detected?: number | null
          duration?: number
          emails_sent?: number | null
          errors?: string[] | null
          id?: string
          pairs_scanned?: string[]
          reversals_detected?: number | null
          success?: boolean | null
          timestamp?: string | null
          trades_generated?: number | null
        }
        Relationships: []
      }
      premium_trades: {
        Row: {
          closed_at: string | null
          confidence: number
          created_at: string | null
          direction: string
          email_sent: boolean | null
          entry_price: number
          explanation: string
          id: string
          outcome: string | null
          pair: string
          pnl: number | null
          risk_reward: string
          score: number
          score_breakdown: Json
          status: string
          stop_loss: number
          take_profit_1: number
          take_profit_2: number
          take_profit_3: number | null
          triggered_by: Json
          user_id: string
        }
        Insert: {
          closed_at?: string | null
          confidence: number
          created_at?: string | null
          direction: string
          email_sent?: boolean | null
          entry_price: number
          explanation: string
          id?: string
          outcome?: string | null
          pair: string
          pnl?: number | null
          risk_reward: string
          score: number
          score_breakdown: Json
          status?: string
          stop_loss: number
          take_profit_1: number
          take_profit_2: number
          take_profit_3?: number | null
          triggered_by: Json
          user_id: string
        }
        Update: {
          closed_at?: string | null
          confidence?: number
          created_at?: string | null
          direction?: string
          email_sent?: boolean | null
          entry_price?: number
          explanation?: string
          id?: string
          outcome?: string | null
          pair?: string
          pnl?: number | null
          risk_reward?: string
          score?: number
          score_breakdown?: Json
          status?: string
          stop_loss?: number
          take_profit_1?: number
          take_profit_2?: number
          take_profit_3?: number | null
          triggered_by?: Json
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_balance: number | null
          avatar_url: string | null
          created_at: string
          daily_pnl: number | null
          daily_trade_count: number | null
          email: string
          full_name: string | null
          id: string
          last_trade_date: string | null
          live_trading_enabled: boolean | null
          live_trading_pairs: string[] | null
          max_drawdown: number | null
          phone_number: string | null
          phone_verified: boolean | null
          total_pnl: number | null
          updated_at: string
        }
        Insert: {
          account_balance?: number | null
          avatar_url?: string | null
          created_at?: string
          daily_pnl?: number | null
          daily_trade_count?: number | null
          email: string
          full_name?: string | null
          id: string
          last_trade_date?: string | null
          live_trading_enabled?: boolean | null
          live_trading_pairs?: string[] | null
          max_drawdown?: number | null
          phone_number?: string | null
          phone_verified?: boolean | null
          total_pnl?: number | null
          updated_at?: string
        }
        Update: {
          account_balance?: number | null
          avatar_url?: string | null
          created_at?: string
          daily_pnl?: number | null
          daily_trade_count?: number | null
          email?: string
          full_name?: string | null
          id?: string
          last_trade_date?: string | null
          live_trading_enabled?: boolean | null
          live_trading_pairs?: string[] | null
          max_drawdown?: number | null
          phone_number?: string | null
          phone_verified?: boolean | null
          total_pnl?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      scanner_activity: {
        Row: {
          active_checks: Json | null
          created_at: string | null
          current_stage: string
          id: string
          last_message: string
          metadata: Json | null
          pair_symbol: string
          predetermination_score: number | null
          progress_percent: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          active_checks?: Json | null
          created_at?: string | null
          current_stage: string
          id?: string
          last_message: string
          metadata?: Json | null
          pair_symbol: string
          predetermination_score?: number | null
          progress_percent?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          active_checks?: Json | null
          created_at?: string | null
          current_stage?: string
          id?: string
          last_message?: string
          metadata?: Json | null
          pair_symbol?: string
          predetermination_score?: number | null
          progress_percent?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      signal_attempts_log: {
        Row: {
          accepted: boolean
          criteria_results: Json | null
          direction: string | null
          id: string
          module: string
          pair: string
          patterns_detected: Json
          processing_time_ms: number | null
          rejection_reasons: string[] | null
          score: number
          setup_details: Json | null
          timestamp: string
          user_id: string | null
        }
        Insert: {
          accepted: boolean
          criteria_results?: Json | null
          direction?: string | null
          id: string
          module: string
          pair: string
          patterns_detected: Json
          processing_time_ms?: number | null
          rejection_reasons?: string[] | null
          score: number
          setup_details?: Json | null
          timestamp?: string
          user_id?: string | null
        }
        Update: {
          accepted?: boolean
          criteria_results?: Json | null
          direction?: string | null
          id?: string
          module?: string
          pair?: string
          patterns_detected?: Json
          processing_time_ms?: number | null
          rejection_reasons?: string[] | null
          score?: number
          setup_details?: Json | null
          timestamp?: string
          user_id?: string | null
        }
        Relationships: []
      }
      signal_performance: {
        Row: {
          closed_at: string | null
          confidence: number
          created_at: string
          entry_price: number
          ict_setup: string | null
          id: string
          lot_size: number | null
          pair_symbol: string
          pips_gained: number | null
          result: string | null
          reward_amount: number | null
          risk_amount: number | null
          session: string | null
          signal_id: string | null
          signal_type: string
          stop_loss: number
          take_profit: number
          user_id: string
        }
        Insert: {
          closed_at?: string | null
          confidence: number
          created_at?: string
          entry_price: number
          ict_setup?: string | null
          id?: string
          lot_size?: number | null
          pair_symbol: string
          pips_gained?: number | null
          result?: string | null
          reward_amount?: number | null
          risk_amount?: number | null
          session?: string | null
          signal_id?: string | null
          signal_type: string
          stop_loss: number
          take_profit: number
          user_id: string
        }
        Update: {
          closed_at?: string | null
          confidence?: number
          created_at?: string
          entry_price?: number
          ict_setup?: string | null
          id?: string
          lot_size?: number | null
          pair_symbol?: string
          pips_gained?: number | null
          result?: string | null
          reward_amount?: number | null
          risk_amount?: number | null
          session?: string | null
          signal_id?: string | null
          signal_type?: string
          stop_loss?: number
          take_profit?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "signal_performance_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sms_alerts: {
        Row: {
          alert_type: string
          confidence: number | null
          created_at: string
          id: string
          message: string
          metadata: Json | null
          pair_symbol: string
          read: boolean | null
          sent_at: string
          signal_direction: string | null
          strategy_type: string
          user_id: string
        }
        Insert: {
          alert_type: string
          confidence?: number | null
          created_at?: string
          id?: string
          message: string
          metadata?: Json | null
          pair_symbol: string
          read?: boolean | null
          sent_at?: string
          signal_direction?: string | null
          strategy_type: string
          user_id: string
        }
        Update: {
          alert_type?: string
          confidence?: number | null
          created_at?: string
          id?: string
          message?: string
          metadata?: Json | null
          pair_symbol?: string
          read?: boolean | null
          sent_at?: string
          signal_direction?: string | null
          strategy_type?: string
          user_id?: string
        }
        Relationships: []
      }
      trade_history: {
        Row: {
          confidence: number | null
          created_at: string
          entry_price: number | null
          ict_analysis: Json | null
          id: string
          pair_symbol: string
          reasoning: string | null
          session: string | null
          signal_type: string
          stop_loss: number | null
          sub_strategy: string | null
          take_profit: number | null
          timeframe: string | null
          trust_score: number | null
          user_id: string
        }
        Insert: {
          confidence?: number | null
          created_at?: string
          entry_price?: number | null
          ict_analysis?: Json | null
          id?: string
          pair_symbol: string
          reasoning?: string | null
          session?: string | null
          signal_type: string
          stop_loss?: number | null
          sub_strategy?: string | null
          take_profit?: number | null
          timeframe?: string | null
          trust_score?: number | null
          user_id: string
        }
        Update: {
          confidence?: number | null
          created_at?: string
          entry_price?: number | null
          ict_analysis?: Json | null
          id?: string
          pair_symbol?: string
          reasoning?: string | null
          session?: string | null
          signal_type?: string
          stop_loss?: number | null
          sub_strategy?: string | null
          take_profit?: number | null
          timeframe?: string | null
          trust_score?: number | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_subscriptions: {
        Row: {
          created_at: string
          id: string
          plan: Database["public"]["Enums"]["subscription_plan"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          plan?: Database["public"]["Enums"]["subscription_plan"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          plan?: Database["public"]["Enums"]["subscription_plan"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      users: {
        Row: {
          email: string
          id: string
        }
        Insert: {
          email: string
          id: string
        }
        Update: {
          email?: string
          id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cleanup_old_ema_alerts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_multi_tf_alerts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      get_user_plan: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["subscription_plan"]
      }
      has_plan: {
        Args: {
          _plan: Database["public"]["Enums"]["subscription_plan"]
          _user_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      log_audit: {
        Args: { _action: string; _details?: Json; _user_id: string }
        Returns: string
      }
      reset_daily_trade_counts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      subscription_plan: "free" | "trader" | "pro" | "student"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
      subscription_plan: ["free", "trader", "pro", "student"],
    },
  },
} as const
