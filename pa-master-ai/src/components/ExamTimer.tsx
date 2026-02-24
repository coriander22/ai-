import { Clock } from 'lucide-react';

interface ExamTimerProps {
  timeLeft: number;
  isPaused: boolean;
  isSubmitted: boolean;
}

const ExamTimer = ({ timeLeft, isPaused, isSubmitted }: ExamTimerProps) => {
  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  const pad = (n: number) => n.toString().padStart(2, '0');

  const isUrgent = timeLeft < 600 && !isSubmitted; // < 10 min

  return (
    <div
      className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-mono font-medium transition-colors ${
        isSubmitted
          ? 'bg-muted text-muted-foreground'
          : isUrgent
          ? 'bg-destructive/10 text-destructive animate-pulse'
          : isPaused
          ? 'bg-secondary text-muted-foreground'
          : 'bg-gold-muted text-gold'
      }`}
    >
      <Clock size={14} />
      <span>{pad(hours)}:{pad(minutes)}:{pad(seconds)}</span>
      {isPaused && !isSubmitted && <span className="text-xs">(已暂停)</span>}
    </div>
  );
};

export default ExamTimer;
