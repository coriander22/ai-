import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import ChatMessage from '@/components/ChatMessage';
import ChatInput from '@/components/ChatInput';
import QuickActions from '@/components/QuickActions';
import ExamPaper from '@/components/ExamPaper';
import ThinkingIndicator from '@/components/ThinkingIndicator';
import { simulateAIResponse, MessageType } from '@/lib/mockAI';
import { GraduationCap, BookOpen, Clock } from 'lucide-react';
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

interface ChatViewProps {
  onHome: () => void;
  onStartExam: () => void;
}

import QuestionCard from '@/components/QuestionCard';

const ChatView = ({ onHome, onStartExam }: ChatViewProps) => {
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showExamDialog, setShowExamDialog] = useState(false);
  const [thinkingMessage, setThinkingMessage] = useState("专家 AI 正在构思您的问题……");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isLoading, thinkingMessage]);

  const handleSend = async (input: string, actionId?: string) => {
    const userMsg: MessageType = { role: 'user', content: actionId ? `[快捷操作] ${input}` : input };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);
    setThinkingMessage("专家 AI 正在构思您的问题……");

    try {
      const responses = await simulateAIResponse(input, actionId, (msg) => {
          setThinkingMessage(msg);
      });
      
      // Check for command messages
      const commandMsg = responses.find(r => r.role === 'command');
      if (commandMsg && commandMsg.content === 'open_exam_dialog') {
          setShowExamDialog(true);
          // Don't add command message to chat history
          const otherResponses = responses.filter(r => r.role !== 'command');
          if (otherResponses.length > 0) {
              setMessages((prev) => [...prev, ...otherResponses]);
          }
      } else {
          setMessages((prev) => [...prev, ...responses]);
      }
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: '抱歉，生成失败，请重试。' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (actionId: string) => {
    if (actionId === 'full-exam') {
      setShowExamDialog(true);
      return;
    }

    if (actionId === 'random') {
        const randomPrompts = ['出一道真题', '来个名词解释', '出一道模拟题'];
        const randomPrompt = randomPrompts[Math.floor(Math.random() * randomPrompts.length)];
        handleSend(randomPrompt, actionId);
        return;
    }

    if (actionId === 'case-study') {
        // Send a prompt that implies random case selection without a specific keyword
        handleSend('随机抽取一个时政案例出题', actionId);
        return;
    }

    const labels: Record<string, string> = {
      'full-exam': '一键组卷',
      // random: '随机抽题', // Handled above
      // 'case-study': '时政案例', // Handled above
    };
    handleSend(labels[actionId] || actionId, actionId);
  };

  const isEmpty = messages.length === 0 && !isLoading;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="flex h-screen flex-col bg-background"
    >
      <Navbar onHome={onHome} />

      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-6">
          {isEmpty && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                <GraduationCap size={32} className="text-primary" />
              </div>
              <h2 className="mb-2 text-2xl font-bold font-serif-heading text-foreground">
                自由聊天出题
              </h2>
              <p className="max-w-md text-sm text-muted-foreground">
                输入你的需求，AI 将为你定制专属题目
              </p>
            </div>
          )}

          <div className="space-y-5">
            {messages.map((msg, i) => {
              if (msg.role === 'command') return null;
              if (msg.role === 'exam') {
                return <ExamPaper key={i} title={msg.title} questions={msg.questions} showSaveButton />;
              }
              if (msg.role === 'question') {
                  return <QuestionCard key={i} data={msg.data} />;
              }
              return <ChatMessage key={i} role={msg.role} content={msg.content} />;
            })}
            {isLoading && <ThinkingIndicator message={thinkingMessage} />}
          </div>
        </div>
      </div>

      <div className="border-t bg-background/80 backdrop-blur-sm">
        <div className="mx-auto max-w-3xl px-4 py-3 space-y-3">
          <QuickActions onAction={handleQuickAction} disabled={isLoading} />
          <ChatInput onSend={(msg) => handleSend(msg)} disabled={isLoading} />
        </div>
      </div>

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
              onClick={onStartExam}
              className="flex-1 rounded-xl bg-gold text-white hover:bg-gold/90"
            >
              确认进入考场
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
};

export default ChatView;
