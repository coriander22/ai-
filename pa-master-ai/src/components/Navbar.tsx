import { GraduationCap, Home, History } from 'lucide-react';
import { KnowledgeBaseDialog } from './KnowledgeBaseDialog';

interface NavbarProps {
  onHome?: () => void;
}

const Navbar = ({ onHome }: NavbarProps) => {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/80 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
        <div className="flex items-center gap-3">
          {onHome && (
            <button
              onClick={onHome}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              title="返回首页"
            >
              <Home size={18} />
            </button>
          )}
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <GraduationCap size={18} className="text-primary-foreground" />
            </div>
            <h1 className="text-lg font-semibold tracking-tight font-serif-heading">
              PA Master AI
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
            <History size={16} />
            <span className="hidden sm:inline">历史记录</span>
          </button>
          <KnowledgeBaseDialog />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
