import { useState, useEffect } from 'react';
import { ChevronDown, CheckCircle2, Archive } from 'lucide-react';
import { saveSingleQuestion } from '@/lib/archive';
import { toast } from 'sonner';

export interface ExamQuestion {
  id: string;
  type: string;
  question: string;
  answer: string;
}

interface ExamPaperProps {
  title: string;
  questions: ExamQuestion[];
  onAnswerChange?: (questionId: string, hasContent: boolean) => void;
  onAnswerTextChange?: (questionId: string, text: string) => void;
  isSubmitted?: boolean;
  /** When true, show per-question "save to archive" button (chat mode) */
  showSaveButton?: boolean;
}

const QuestionCard = ({
  q,
  index,
  onAnswerChange,
  onAnswerTextChange,
  isSubmitted,
  showSaveButton,
}: {
  q: ExamQuestion;
  index: number;
  onAnswerChange?: (questionId: string, hasContent: boolean) => void;
  onAnswerTextChange?: (questionId: string, text: string) => void;
  isSubmitted?: boolean;
  showSaveButton?: boolean;
}) => {
  const [userAnswer, setUserAnswer] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    onAnswerChange?.(q.id, userAnswer.trim().length > 0);
  }, [userAnswer, q.id, onAnswerChange]);

  useEffect(() => {
    onAnswerTextChange?.(q.id, userAnswer);
  }, [userAnswer, q.id, onAnswerTextChange]);

  useEffect(() => {
    if (isSubmitted) setShowAnswer(true);
  }, [isSubmitted]);

  const handleSave = () => {
    saveSingleQuestion(q, userAnswer);
    setSaved(true);
    toast.success('已保存到答题档案');
  };

  const isCaseStudy = q.type === '案例分析' || q.type === '案例分析题';

  // Parse case study content if needed
  // Assuming format: "[案例材料]\n... \n\n[案例设问]\n..."
  // or simple concatenation. We try to split it for better display.
  let material = '';
  let questions = q.question;
  
  if (isCaseStudy) {
    // Try to split by common markers if present
    const materialMarker = '[案例材料]';
    const questionMarker = '[案例设问]';
    
    if (q.question.includes(materialMarker) && q.question.includes(questionMarker)) {
       const parts = q.question.split(questionMarker);
       if (parts.length > 1) {
         material = parts[0].replace(materialMarker, '').trim();
         questions = parts[1].trim();
       }
    }
  }

  return (
    <div id={`question-${q.id}`} className="paper-card p-5 animate-slide-up transition-all duration-300">
      <div className="mb-3 flex items-center gap-2">
        <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
          {q.type}
        </span>
        <span className="text-xs text-muted-foreground">第 {index + 1} 题</span>
        {userAnswer.trim() && (
          <CheckCircle2 size={14} className="text-green-500 ml-auto" />
        )}
      </div>

      {isCaseStudy && material ? (
        <div className="mb-4">
          <div className="bg-muted/30 p-4 rounded-lg border text-muted-foreground/90 relative mt-2 mb-4">
            <div className="absolute -top-2.5 left-3 bg-background px-2 text-xs font-semibold text-primary uppercase tracking-wider border rounded-full">
              案例材料
            </div>
            <div className="text-sm leading-relaxed whitespace-pre-wrap">
              {material}
            </div>
          </div>
          
          <div className="space-y-2">
             <div className="flex items-center gap-2 font-semibold text-foreground text-sm">
                <div className="w-1 h-4 bg-primary rounded-full" />
                案例设问
             </div>
             <div className="pl-3 border-l-2 border-muted ml-0.5 text-sm leading-relaxed whitespace-pre-wrap font-serif-heading">
               {questions}
             </div>
          </div>
        </div>
      ) : (
        <h3 className="mb-4 text-base font-semibold leading-relaxed font-serif-heading text-foreground whitespace-pre-wrap">
          {q.question}
        </h3>
      )}

      <textarea
        value={userAnswer}
        onChange={(e) => setUserAnswer(e.target.value)}
        placeholder="在此输入您的答案……"
        disabled={isSubmitted}
        className="mb-3 w-full resize-none rounded-lg border bg-background p-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60 disabled:cursor-not-allowed"
        rows={3}
      />

      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setShowAnswer(!showAnswer)}
          className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/5"
        >
          <CheckCircle2 size={16} />
          <span>{showAnswer ? '收起解析' : '查看解析'}</span>
          <ChevronDown
            size={14}
            className={`transition-transform duration-200 ${showAnswer ? 'rotate-180' : ''}`}
          />
        </button>

        {showSaveButton && (
          <button
            onClick={handleSave}
            disabled={saved}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              saved
                ? 'text-green-600 bg-green-500/10 cursor-default'
                : 'text-gold hover:bg-gold/5'
            }`}
          >
            <Archive size={14} />
            <span>{saved ? '已保存' : '保存到档案'}</span>
          </button>
        )}
      </div>

      <div
        className={`grid transition-all duration-300 ease-in-out ${
          showAnswer ? 'mt-3 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="answer-panel p-4">
            <p className="text-xs font-semibold text-accent-foreground mb-2">📖 参考答案</p>
            <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-line">{q.answer}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const ExamPaper = ({ title, questions, onAnswerChange, onAnswerTextChange, isSubmitted, showSaveButton }: ExamPaperProps) => {
  return (
    <div className="animate-slide-up space-y-4">
      <div className="flex items-center gap-2">
        <div className="h-1 w-6 rounded-full bg-primary" />
        <h2 className="text-base font-bold font-serif-heading text-foreground">{title}</h2>
      </div>
      <div className="space-y-4">
        {questions.map((q, i) => (
          <QuestionCard
            key={q.id}
            q={q}
            index={i}
            onAnswerChange={onAnswerChange}
            onAnswerTextChange={onAnswerTextChange}
            isSubmitted={isSubmitted}
            showSaveButton={showSaveButton}
          />
        ))}
      </div>
    </div>
  );
};

export default ExamPaper;
