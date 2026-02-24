import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import ExamPaper from '@/components/ExamPaper';
import ExamLoading from '@/components/ExamLoading';
import ExamTimer from '@/components/ExamTimer';
import ExamProgressBar from '@/components/ExamProgressBar';
import { ExamQuestion } from '@/components/ExamPaper';
import { saveExamToArchive } from '@/lib/archive';
import { simulateAIResponse } from '@/lib/mockAI';
import { toast } from 'sonner';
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
import { Send, CheckCircle2, Archive } from 'lucide-react';

interface ExamViewProps {
  onHome: () => void;
}

const TOTAL_TIME = 3 * 60 * 60;

const ExamView = ({ onHome }: ExamViewProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState("AI 专家正在整理您的个性化问题……");
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [examTitle, setExamTitle] = useState('公共管理学 模拟试卷');
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [isPaused, setIsPaused] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [answeredMap, setAnsweredMap] = useState<Record<string, boolean>>({});
  const [answersText, setAnswersText] = useState<Record<string, string>>({});
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const fetchExam = async () => {
      try {
        const responses = await simulateAIResponse('执行全真组卷生成任务', 'full-exam', (msg) => {
          setLoadingMessage(msg);
        });
        const examResponse = responses.find(r => r.role === 'exam');
        
        if (examResponse && examResponse.role === 'exam') {
          // Add default empty answers if missing
          const processedQuestions = examResponse.questions.map(q => ({
            ...q,
            answer: q.answer || '（本题为模拟生成，暂无标准答案）'
          }));
          
          setQuestions(processedQuestions);
          setExamTitle(examResponse.title || '公共管理学 模拟试卷');
        } else {
          toast.error('试卷生成失败，请重试');
          onHome();
        }
      } catch (error) {
        console.error('Failed to generate exam:', error);
        toast.error('网络错误，请稍后重试');
        onHome();
      } finally {
        setIsLoading(false);
      }
    };

    fetchExam();
  }, [onHome]);

  const SECTIONS = [
    { type: '名词解释', label: '名词解释', count: 5, start: 0 },
    { type: '简答题', label: '简答题', count: 4, start: 5 },
    { type: '案例分析', label: '案例分析', count: 2, start: 9 },
  ];

  useEffect(() => {
    if (isLoading || isPaused || isSubmitted) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          setIsSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isLoading, isPaused, isSubmitted]);

  const handleAnswerChange = useCallback((questionId: string, hasContent: boolean) => {
    setAnsweredMap((prev) => ({ ...prev, [questionId]: hasContent }));
  }, []);

  const handleAnswerTextChange = useCallback((questionId: string, text: string) => {
    setAnswersText((prev) => ({ ...prev, [questionId]: text }));
  }, []);

  const answeredCount = Object.values(answeredMap).filter(Boolean).length;
  const totalQuestions = questions.length;

  const handleSubmit = () => setShowSubmitDialog(true);

  const confirmSubmit = () => {
    setIsSubmitted(true);
    setShowSubmitDialog(false);
    if (timerRef.current) clearInterval(timerRef.current);
    
    // Automatically save to archive on submission
    const timeSpent = TOTAL_TIME - timeLeft;
    saveExamToArchive(examTitle, questions, answersText, timeSpent);
    toast.success('试卷已提交并保存到档案');
  };

  const handleSaveExam = () => {
    const timeSpent = TOTAL_TIME - timeLeft;
    saveExamToArchive(examTitle, questions, answersText, timeSpent);
    toast.success('模拟卷已保存到答题档案');
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3 }}
      className="flex h-screen flex-col bg-background"
    >
      <Navbar onHome={onHome} />

      {!isLoading && (
        <div className="sticky top-14 z-40 border-b bg-card/95 backdrop-blur-sm">
          <div className="mx-auto max-w-3xl px-4 py-3">
            <ExamProgressBar sections={SECTIONS} answeredMap={answeredMap} questions={questions} />
            <div className="mt-3 flex items-center justify-between">
              <ExamTimer timeLeft={timeLeft} isPaused={isPaused} isSubmitted={isSubmitted} />
              <div className="flex items-center gap-2">
                {!isSubmitted && (
                  <>
                    <button
                      onClick={() => setIsPaused(!isPaused)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        isPaused
                          ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                          : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                      }`}
                    >
                      {isPaused ? '▶ 继续答题' : '⏸ 暂停'}
                    </button>
                    <button
                      onClick={handleSubmit}
                      className="flex items-center gap-1.5 rounded-lg bg-gold px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-gold/90"
                    >
                      <Send size={12} />
                      交卷（{answeredCount}/{totalQuestions}）
                    </button>
                  </>
                )}
                {isSubmitted && (
                  <div className="flex items-center gap-1.5 rounded-lg bg-green-500/10 px-3 py-1.5 text-xs font-medium text-green-600">
                    <CheckCircle2 size={14} />
                    已交卷
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pause overlay */}
      {isPaused && !isLoading && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div className="mb-4 text-5xl">⏸</div>
            <h2 className="text-xl font-bold font-serif-heading text-foreground mb-2">考试已暂停</h2>
            <p className="text-sm text-muted-foreground mb-5">计时器已停止，点击继续恢复答题</p>
            <div className="flex flex-col items-center gap-3">
              <button
                onClick={() => setIsPaused(false)}
                className="rounded-xl bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                ▶ 继续答题
              </button>
              <button
                onClick={handleSaveExam}
                className="flex items-center gap-2 rounded-xl bg-gold/10 px-5 py-2 text-sm font-medium text-gold hover:bg-gold/20 transition-colors"
              >
                <Archive size={16} />
                保存到档案
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-6">
          {isLoading ? (
            <ExamLoading message={loadingMessage} />
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="mb-6 text-center">
                <div className="inline-flex items-center gap-2 rounded-full bg-gold-muted px-4 py-1.5 text-xs font-medium text-gold mb-3">
                  <span>模拟试卷</span>
                </div>
                <h1 className="text-2xl font-bold font-serif-exam text-foreground mb-1">
                  {examTitle}
                </h1>
                <p className="text-xs text-muted-foreground">
                  5 名词解释 · 4 简答题 · 2 案例分析 · 总分 100 分
                </p>
              </div>

              <ExamPaper title="名词解释（每题 4 分，共 20 分）" questions={questions.slice(0, 5)} onAnswerChange={handleAnswerChange} onAnswerTextChange={handleAnswerTextChange} isSubmitted={isSubmitted} />
              <div className="my-6" />
              <ExamPaper title="简答题（每题 10 分，共 40 分）" questions={questions.slice(5, 9)} onAnswerChange={handleAnswerChange} onAnswerTextChange={handleAnswerTextChange} isSubmitted={isSubmitted} />
              <div className="my-6" />
              <ExamPaper title="案例分析（每题 20 分，共 40 分）" questions={questions.slice(9)} onAnswerChange={handleAnswerChange} onAnswerTextChange={handleAnswerTextChange} isSubmitted={isSubmitted} />
              <div className="h-8" />
            </motion.div>
          )}
        </div>
      </div>

      <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <AlertDialogContent className="max-w-sm rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-center font-serif-heading">确认交卷？</AlertDialogTitle>
            <AlertDialogDescription className="text-center text-sm">
              <span className="block mt-2">
                你已完成 <strong className="text-foreground">{answeredCount}</strong> / {totalQuestions} 题
              </span>
              {answeredCount < totalQuestions && (
                <span className="block mt-1 text-destructive text-xs">
                  还有 {totalQuestions - answeredCount} 题未作答
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-2 flex gap-2 sm:flex-row">
            <AlertDialogCancel className="flex-1 rounded-xl">继续答题</AlertDialogCancel>
            <AlertDialogAction onClick={confirmSubmit} className="flex-1 rounded-xl bg-gold text-white hover:bg-gold/90">
              确认交卷
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
};

export default ExamView;
