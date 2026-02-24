import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

interface ExamLoadingProps {
  message?: string;
}

const ExamLoading = ({ message = "AI 专家正在整理您的个性化问题……" }: ExamLoadingProps) => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-5"
      >
        <div className="relative">
          <div className="h-16 w-16 rounded-full border-4 border-muted" />
          <div className="absolute inset-0 h-16 w-16 rounded-full border-4 border-transparent border-t-gold animate-spin-slow" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 size={20} className="text-gold animate-spin" />
          </div>
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-foreground mb-1">{message}</p>
          <p className="text-xs text-muted-foreground">5 名词解释 + 4 简答题 + 2 案例分析</p>
        </div>
      </motion.div>
    </div>
  );
};

export default ExamLoading;
