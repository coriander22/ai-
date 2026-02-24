import { FileText, Target, Newspaper } from 'lucide-react';

interface QuickActionsProps {
  onAction: (action: string) => void;
  disabled?: boolean;
}

const actions = [
  { id: 'full-exam', icon: FileText, label: '一键组卷', emoji: '📝' },
  { id: 'random', icon: Target, label: '随机抽题', emoji: '🎯' },
  { id: 'case-study', icon: Newspaper, label: '时政案例', emoji: '📰' },
];

const QuickActions = ({ onAction, disabled }: QuickActionsProps) => {
  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
      {actions.map((action) => (
        <button
          key={action.id}
          onClick={() => onAction(action.id)}
          disabled={disabled}
          className="flex shrink-0 items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-all hover:border-primary/30 hover:bg-primary/5 hover:shadow-md active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50"
        >
          <span>{action.emoji}</span>
          <span>{action.label}</span>
        </button>
      ))}
    </div>
  );
};

export default QuickActions;
