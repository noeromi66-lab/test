import { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { History, TrendingUp, TrendingDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Trade {
  id: string;
  pair_symbol: string;
  signal_type: string;
  entry_price: number | null;
  stop_loss: number | null;
  take_profit: number | null;
  confidence: number;
  reasoning: string;
  timeframe: string;
  created_at: string;
  ict_analysis: any;
}

interface TradeHistorySheetProps {
  unreadCount: number;
  onOpen: () => void;
}

const TradeHistorySheet = ({ unreadCount, onOpen }: TradeHistorySheetProps) => {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const fetchTrades = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('trade_history')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setTrades(data || []);
    } catch (error) {
      console.error('Error fetching trades:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrades();
  }, []);

  const handleOpen = () => {
    setIsOpen(true);
    onOpen();
    fetchTrades();
    // Hide other UI elements
    document.getElementById('blog-button')?.classList.add('hidden');
    document.getElementById('hamburger-menu')?.parentElement?.classList.add('hidden');
  };

  const handleClose = () => {
    setIsOpen(false);
    // Show UI elements when sheet closes
    document.getElementById('blog-button')?.classList.remove('hidden');
    document.getElementById('hamburger-menu')?.parentElement?.classList.remove('hidden');
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => {
      if (open) {
        handleOpen();
      } else {
        handleClose();
      }
    }}>
      <SheetTrigger asChild>
        <Button 
          variant="outline" 
          size="icon" 
          className={`relative ${isOpen ? 'hidden' : ''}`}
        >
          <History className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-xl">
        <SheetHeader className="pl-12">
          <SheetTitle>Trade History</SheetTitle>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-100px)] mt-4">
          {loading ? (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">Loading trades...</p>
            </div>
          ) : trades.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">No trades yet. Generate your first signal!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {trades.map((trade) => (
                <Card 
                  key={trade.id} 
                  className="cursor-pointer hover:border-primary/50 transition-colors"
                  onClick={() => setSelectedTrade(selectedTrade?.id === trade.id ? null : trade)}
                >
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {trade.signal_type === 'BUY' ? (
                          <TrendingUp className="w-4 h-4 text-success" />
                        ) : trade.signal_type === 'SELL' ? (
                          <TrendingDown className="w-4 h-4 text-destructive" />
                        ) : null}
                        <span className="font-bold">{trade.pair_symbol}</span>
                        <Badge variant={trade.signal_type === 'BUY' ? 'default' : 'destructive'}>
                          {trade.signal_type}
                        </Badge>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(trade.created_at).toLocaleString()}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-4 text-xs mb-2">
                      <span className="text-muted-foreground">Confidence: {trade.confidence}%</span>
                      <span className="text-muted-foreground">TF: {trade.timeframe}</span>
                    </div>

                    {trade.entry_price && (
                      <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                        <div>
                          <span className="text-muted-foreground">Entry: </span>
                          <span className="font-semibold">${trade.entry_price.toFixed(2)}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">SL: </span>
                          <span className="font-semibold">${trade.stop_loss?.toFixed(2)}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">TP: </span>
                          <span className="font-semibold">${trade.take_profit?.toFixed(2)}</span>
                        </div>
                      </div>
                    )}

                    {selectedTrade?.id === trade.id && (
                      <div className="mt-3 pt-3 border-t border-border">
                        <p className="text-xs text-foreground leading-relaxed">
                          {trade.reasoning}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};

export default TradeHistorySheet;
