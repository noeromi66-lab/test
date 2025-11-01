import { useState, useEffect } from "react";
import { Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { getCETSessionWindows, getCETTime } from "@/utils/cetTime";

interface KillzoneCountdownProps {
  onKillzoneActive: (active: boolean) => void;
}

const KillzoneCountdown = ({ onKillzoneActive }: KillzoneCountdownProps) => {
  const [timeLeft, setTimeLeft] = useState<string>("");
  const [isActive, setIsActive] = useState(false);
  const [currentSession, setCurrentSession] = useState<string>("");

  useEffect(() => {
    const checkKillzone = () => {
      const windows = getCETSessionWindows();
      const cetTime = getCETTime();

      // Check if weekend
      if (windows.isWeekend) {
        setIsActive(false);
        setCurrentSession("");
        setTimeLeft("Markets closed on weekends");
        onKillzoneActive(false);
        return;
      }

      // London Killzone: 7-11 CET
      if (windows.londonKillzone) {
        setIsActive(true);
        setCurrentSession("London Killzone");
        const endMinutes = (11 * 60) - (cetTime.hour * 60 + cetTime.minute);
        const hours = Math.floor(endMinutes / 60);
        const mins = endMinutes % 60;
        setTimeLeft(`${hours}h ${mins}m remaining`);
        onKillzoneActive(true);
        return;
      }

      // NYC Killzone: 14-17 CET
      if (windows.nycKillzone) {
        setIsActive(true);
        setCurrentSession("New York Killzone");
        const endMinutes = (17 * 60) - (cetTime.hour * 60 + cetTime.minute);
        const hours = Math.floor(endMinutes / 60);
        const mins = endMinutes % 60;
        setTimeLeft(`${hours}h ${mins}m remaining`);
        onKillzoneActive(true);
        return;
      }

      // Outside killzone - calculate time until next session
      setIsActive(false);
      let nextSession = "";
      let minutesUntil = 0;

      if (cetTime.hour < 7) {
        nextSession = "London Killzone";
        minutesUntil = (7 * 60) - (cetTime.hour * 60 + cetTime.minute);
      } else if (cetTime.hour >= 11 && cetTime.hour < 14) {
        nextSession = "New York Killzone";
        minutesUntil = (14 * 60) - (cetTime.hour * 60 + cetTime.minute);
      } else {
        // After NYC session
        if (cetTime.day === 5) {
          nextSession = "London Killzone (Monday)";
          const hoursUntilMonday = (24 - cetTime.hour) + 48 + 7;
          minutesUntil = hoursUntilMonday * 60 - cetTime.minute;
        } else {
          nextSession = "London Killzone (tomorrow)";
          minutesUntil = (24 - cetTime.hour + 7) * 60 - cetTime.minute;
        }
      }

      const hours = Math.floor(minutesUntil / 60);
      const mins = minutesUntil % 60;
      setCurrentSession(nextSession);
      setTimeLeft(`${hours}h ${mins}m until ${nextSession}`);
      onKillzoneActive(false);
    };

    checkKillzone();
    const interval = setInterval(checkKillzone, 60000);

    return () => clearInterval(interval);
  }, [onKillzoneActive]);

  if (isActive) {
    return (
      <Card className="border-primary/50 bg-primary/10">
        <CardContent className="pt-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-primary animate-pulse" />
            <span className="text-sm font-bold text-primary">{currentSession} ACTIVE</span>
          </div>
          <p className="text-xs text-muted-foreground">{timeLeft}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-muted">
      <CardContent className="pt-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-semibold text-foreground">Next Killzone</span>
          </div>
          <p className="text-xs text-muted-foreground">{timeLeft}</p>
          <div className="pt-2 border-t border-border">
            <p className="text-xs text-muted-foreground leading-relaxed">
              We help you get the best signals by focusing on high-volatility killzones. 
              Trading during London (7-11h CET) and New York (14-17h CET) sessions maximizes 
              opportunities with premium liquidity and volume. Outside these times, markets have 
              lower volatility making quality setups rare.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default KillzoneCountdown;
