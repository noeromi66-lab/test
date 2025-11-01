import { useState, useEffect } from "react";

export const useKillzoneTimer = () => {
  const [timeDisplay, setTimeDisplay] = useState<string>("");
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const gmtHour = now.getUTCHours();
      const gmtMinutes = now.getUTCMinutes();
      const gmtDay = now.getUTCDay();

      // Check if weekend (Saturday = 6, Sunday = 0)
      if (gmtDay === 6 || gmtDay === 0) {
        setIsActive(false);
        setTimeDisplay("Closed (Weekend)");
        return;
      }

      // London Killzone: 7-10 GMT
      if (gmtHour >= 7 && gmtHour < 10) {
        setIsActive(true);
        const minutesLeft = (10 - gmtHour - 1) * 60 + (60 - gmtMinutes);
        const hours = Math.floor(minutesLeft / 60);
        const mins = minutesLeft % 60;
        setTimeDisplay(`${hours}h ${mins}m left`);
        return;
      }

      // NYC Killzone: 13-16 GMT
      if (gmtHour >= 13 && gmtHour < 16) {
        setIsActive(true);
        const minutesLeft = (16 - gmtHour - 1) * 60 + (60 - gmtMinutes);
        const hours = Math.floor(minutesLeft / 60);
        const mins = minutesLeft % 60;
        setTimeDisplay(`${hours}h ${mins}m left`);
        return;
      }

      // Outside killzone
      setIsActive(false);
      let minutesUntil = 0;

      if (gmtHour < 7) {
        minutesUntil = (7 - gmtHour - 1) * 60 + (60 - gmtMinutes);
      } else if (gmtHour >= 10 && gmtHour < 13) {
        minutesUntil = (13 - gmtHour - 1) * 60 + (60 - gmtMinutes);
      } else {
        // After NYC session - check if next day is weekend
        if (gmtDay === 5) {
          // Friday after 16:00 - next session is Monday 07:00
          const hoursUntilMonday = (24 - gmtHour) + 48 + 7;
          minutesUntil = (hoursUntilMonday - 1) * 60 + (60 - gmtMinutes);
        } else {
          // Regular weekday - next session is tomorrow 07:00
          minutesUntil = (24 - gmtHour + 7 - 1) * 60 + (60 - gmtMinutes);
        }
      }

      const hours = Math.floor(minutesUntil / 60);
      const mins = minutesUntil % 60;
      setTimeDisplay(`${hours}h ${mins}m until open`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000);

    return () => clearInterval(interval);
  }, []);

  return { timeDisplay, isActive };
};
