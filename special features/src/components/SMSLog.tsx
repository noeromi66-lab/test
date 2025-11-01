import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquare, TrendingUp, AlertCircle, CheckCircle } from "lucide-react";

interface SMSLogEntry {
  id: string;
  timestamp: string;
  type: 'momentum' | 'mss_detected' | 'trade_signal' | 'structure_shift';
  message: string;
  pair?: string;
}

interface SMSLogProps {
  logs: SMSLogEntry[];
}

export const SMSLog = ({ logs }: SMSLogProps) => {
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'momentum':
        return <TrendingUp className="w-4 h-4 text-blue-500" />;
      case 'mss_detected':
        return <AlertCircle className="w-4 h-4 text-amber-500" />;
      case 'structure_shift':
        return <AlertCircle className="w-4 h-4 text-orange-500" />;
      case 'trade_signal':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'momentum':
        return 'Momentum';
      case 'mss_detected':
        return 'MSS Detected';
      case 'structure_shift':
        return 'Structure Shift';
      case 'trade_signal':
        return 'Trade Signal';
      default:
        return 'Alert';
    }
  };

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-4">
        <MessageSquare className="w-5 h-5 text-primary" />
        <h3 className="font-semibold">Recent SMS Alerts (Last 10)</h3>
      </div>

      <ScrollArea className="h-[300px]">
        <div className="space-y-3">
          {logs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No SMS alerts sent yet</p>
            </div>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className="p-3 bg-muted/50 rounded-lg border border-border hover:bg-muted transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{getTypeIcon(log.type)}</div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="outline" className="text-xs">
                        {getTypeLabel(log.type)}
                      </Badge>
                      <span className="text-xs text-muted-foreground font-mono">
                        {log.timestamp}
                      </span>
                    </div>
                    {log.pair && (
                      <p className="text-xs font-medium text-primary">{log.pair}</p>
                    )}
                    <p className="text-sm text-foreground">{log.message}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </Card>
  );
};