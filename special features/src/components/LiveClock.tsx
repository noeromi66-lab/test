import { useState, useEffect } from "react";
import { formatInTimeZone } from "date-fns-tz";
import { Clock } from "lucide-react";

const LiveClock = () => {
  const [currentTime, setCurrentTime] = useState<string>("");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const cetTime = formatInTimeZone(now, "Europe/Paris", "HH:mm:ss");
      const cetDate = formatInTimeZone(now, "Europe/Paris", "EEE, MMM d");
      setCurrentTime(`${cetDate} - ${cetTime} CET`);
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-2">
      <Clock className="w-4 h-4 text-primary animate-pulse" />
      <span className="font-mono text-xs font-semibold bg-gradient-gold bg-clip-text text-transparent">
        {currentTime}
      </span>
    </div>
  );
};

export default LiveClock;
