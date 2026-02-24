import { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, FileText, Sparkles, Award, ArrowRight, BookOpen, Clock, Archive } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';

interface LandingHeroProps {
  onSelectChat: () => void;
  onSelectExam: () => void;
  onSelectArchive: () => void;
}

const LandingHero = ({ onSelectChat, onSelectExam, onSelectArchive }: LandingHeroProps) => {
  const [showExamDialog, setShowExamDialog] = useState(false);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      {/* Background decorative elements */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-gold/5 blur-3xl" />
        <div className="absolute top-1/3 left-1/4 h-2 w-2 rounded-full bg-primary/20 animate-float" />
        <div className="absolute top-1/4 right-1/3 h-1.5 w-1.5 rounded-full bg-gold/25 animate-float-delay" />
        <div className="absolute bottom-1/3 right-1/4 h-2.5 w-2.5 rounded-full bg-primary/15 animate-float" />
      </div>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-12 text-center relative z-10"
      >
        <div className="mb-5 flex items-center justify-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Sparkles size={20} className="text-primary" />
          </div>
        </div>
        <h1 className="mb-3 text-4xl font-bold tracking-tight font-serif-heading text-foreground sm:text-5xl">
          PA Master AI
        </h1>
        <p className="text-base text-muted-foreground max-w-md mx-auto leading-relaxed">
          公共管理专业智能出题助手<br />
          <span className="text-sm">为你的备考注入 AI 智慧</span>
        </p>
      </motion.div>

      {/* Two entry cards */}
      <div className="relative z-10 grid w-full max-w-3xl gap-5 sm:grid-cols-2">
        {/* Card A: Smart Chat */}
        <motion.button
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          whileHover={{ y: -4, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={onSelectChat}
          className="glass-card glass-card-chat group cursor-pointer p-7 text-left transition-all duration-300"
        >
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 transition-colors group-hover:bg-primary/15">
            <MessageSquare size={26} className="text-primary" />
          </div>
          <h2 className="mb-2 text-xl font-bold font-serif-heading text-foreground">
            自由聊天出题
          </h2>
          <p className="mb-5 text-sm leading-relaxed text-muted-foreground">
            输入你的需求（如：关于数字政府的案例题），让 AI 为你定制专属题目。
          </p>
          <div className="flex items-center gap-2 text-sm font-medium text-primary opacity-0 transition-all group-hover:opacity-100">
            <span>开始对话</span>
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
          </div>
        </motion.button>

        {/* Card B: One-Click Exam */}
        <motion.button
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          whileHover={{ y: -4, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowExamDialog(true)}
          className="glass-card glass-card-exam group cursor-pointer p-7 text-left transition-all duration-300"
        >
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-muted transition-colors group-hover:bg-gold/15">
            <div className="relative">
              <FileText size={26} className="text-gold" />
              <Award size={12} className="absolute -right-1 -top-1 text-gold" />
            </div>
          </div>
          <h2 className="mb-2 text-xl font-bold font-serif-heading text-foreground">
            一键极速组卷
          </h2>
          <p className="mb-5 text-sm leading-relaxed text-muted-foreground">
            按照名校真题标准，5 名解 + 4 简答 + 2 案例，快速生成精准模拟卷。
          </p>
          <div className="flex items-center gap-2 text-sm font-medium text-gold opacity-0 transition-all group-hover:opacity-100">
            <span>立即生成</span>
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
          </div>
        </motion.button>
      </div>

      {/* Archive entry */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onSelectArchive}
        className="relative z-10 mt-5 flex w-full max-w-3xl items-center gap-3 rounded-2xl border bg-card/60 backdrop-blur-sm px-5 py-3.5 text-left transition-all hover:bg-card/80 hover:shadow-sm"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
          <Archive size={18} className="text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-foreground">答题档案</h3>
          <p className="text-xs text-muted-foreground">查看保存的答题记录与模拟卷</p>
        </div>
        <ArrowRight size={16} className="text-muted-foreground" />
      </motion.button>

      {/* Bottom tagline */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="mt-10 text-xs text-muted-foreground/60 relative z-10"
      >
        基于 AI 大模型 · 题目仅供学习参考
      </motion.p>

      {/* Exam Confirmation Dialog */}
      <AlertDialog open={showExamDialog} onOpenChange={setShowExamDialog}>
        <AlertDialogContent className="max-w-md rounded-2xl border-gold/20">
          <AlertDialogHeader>
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-muted">
              <BookOpen size={28} className="text-gold" />
            </div>
            <AlertDialogTitle className="text-center text-xl font-serif-heading">
              即将进入模拟考场
            </AlertDialogTitle>
            <AlertDialogDescription asChild className="text-center text-sm leading-relaxed">
              <div>
                <span className="block mt-2 mb-4 text-foreground/80">
                  本次模拟考试包含以下题型：
                </span>
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="rounded-lg bg-secondary p-2.5 text-center">
                    <p className="text-lg font-bold text-foreground">5</p>
                    <p className="text-xs text-muted-foreground">名词解释</p>
                  </div>
                  <div className="rounded-lg bg-secondary p-2.5 text-center">
                    <p className="text-lg font-bold text-foreground">4</p>
                    <p className="text-xs text-muted-foreground">简答题</p>
                  </div>
                  <div className="rounded-lg bg-secondary p-2.5 text-center">
                    <p className="text-lg font-bold text-foreground">2</p>
                    <p className="text-xs text-muted-foreground">案例分析</p>
                  </div>
                </div>
                <div className="flex items-center justify-center gap-2 rounded-lg bg-gold-muted/50 px-3 py-2 text-xs">
                  <Clock size={14} className="text-gold" />
                  <span className="text-foreground/70">考试时长 <strong className="text-foreground">3 小时</strong>，支持暂停</span>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-2 flex gap-2 sm:flex-row">
            <AlertDialogCancel className="flex-1 rounded-xl">取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={onSelectExam}
              className="flex-1 rounded-xl bg-gold text-white hover:bg-gold/90"
            >
              确认进入考场
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default LandingHero;
