import { useState, useEffect } from "react";

interface CountdownTimerProps {
  className?: string;
}

const CountdownTimer = ({ className = "" }: CountdownTimerProps) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    // Calculate end of current month
    const getEndOfMonth = () => {
      const now = new Date();
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
      return endOfMonth;
    };

    const calculateTimeLeft = () => {
      const now = new Date();
      const target = getEndOfMonth();
      const difference = target.getTime() - now.getTime();

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, []);

  const TimeBlock = ({ value, label }: { value: number; label: string }) => (
    <div className="flex flex-col items-center">
      <div className="bg-background border-2 border-primary/20 rounded-lg md:rounded-xl w-12 h-12 xs:w-14 xs:h-14 md:w-20 md:h-20 flex items-center justify-center shadow-lg">
        <span className="text-lg xs:text-xl md:text-3xl font-black text-foreground tabular-nums">
          {String(value).padStart(2, '0')}
        </span>
      </div>
      <span className="text-[10px] xs:text-xs md:text-sm text-muted-foreground mt-1 md:mt-2 uppercase tracking-wider font-medium">
        {label}
      </span>
    </div>
  );

  return (
    <div className={`flex items-center justify-center gap-1 xs:gap-2 md:gap-4 ${className}`}>
      <TimeBlock value={timeLeft.days} label="dni" />
      <span className="text-lg xs:text-2xl md:text-4xl font-bold text-primary">:</span>
      <TimeBlock value={timeLeft.hours} label="godz" />
      <span className="text-lg xs:text-2xl md:text-4xl font-bold text-primary">:</span>
      <TimeBlock value={timeLeft.minutes} label="min" />
      <span className="text-lg xs:text-2xl md:text-4xl font-bold text-primary">:</span>
      <TimeBlock value={timeLeft.seconds} label="sek" />
    </div>
  );
};

export default CountdownTimer;
