import { useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import { Archive, FileText, MessageSquare, Trash2, Clock, ChevronDown } from 'lucide-react';
import {
  getSingleArchive,
  getExamArchive,
  deleteSingleArchive,
  deleteExamArchive,
  ArchivedSingleQuestion,
  ArchivedExam,
} from '@/lib/archive';

interface ArchiveViewProps {
  onHome: () => void;
}

const formatDate = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

const formatDuration = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}小时${m}分钟`;
  return `${m}分钟`;
};

const SingleQuestionList = () => {
  const [items, setItems] = useState<ArchivedSingleQuestion[]>(getSingleArchive());
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    deleteSingleArchive(id);
    setItems(getSingleArchive());
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <MessageSquare size={40} className="text-muted-foreground/30 mb-3" />
        <p className="text-sm text-muted-foreground">暂无保存的单题记录</p>
        <p className="text-xs text-muted-foreground/60 mt-1">在聊天出题时点击"保存到档案"即可收藏</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="paper-card p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                  {item.question.type}
                </span>
                <span className="text-xs text-muted-foreground">{formatDate(item.savedAt)}</span>
              </div>
              <h3 className="text-sm font-semibold text-foreground leading-relaxed mb-2">
                {item.question.question}
              </h3>
            </div>
            <button
              onClick={() => handleDelete(item.id)}
              className="shrink-0 rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
              title="删除"
            >
              <Trash2 size={14} />
            </button>
          </div>

          {item.userAnswer && (
            <div className="rounded-lg bg-secondary/50 p-3 mb-2">
              <p className="text-xs font-medium text-muted-foreground mb-1">📝 我的作答</p>
              <p className="text-sm text-foreground/80 leading-relaxed">{item.userAnswer}</p>
            </div>
          )}

          <button
            onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
            className="flex items-center gap-1.5 text-xs font-medium text-primary hover:bg-primary/5 rounded-lg px-2 py-1 transition-colors"
          >
            <span>{expandedId === item.id ? '收起答案' : '查看答案'}</span>
            <ChevronDown size={12} className={`transition-transform ${expandedId === item.id ? 'rotate-180' : ''}`} />
          </button>

          <div className={`grid transition-all duration-300 ${expandedId === item.id ? 'mt-2 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
            <div className="overflow-hidden">
              <div className="answer-panel p-3">
                <p className="text-xs font-semibold text-accent-foreground mb-1">📖 参考答案</p>
                <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-line">{item.question.answer}</p>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const ExamList = () => {
  const [items, setItems] = useState<ArchivedExam[]>(getExamArchive());
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    deleteExamArchive(id);
    setItems(getExamArchive());
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <FileText size={40} className="text-muted-foreground/30 mb-3" />
        <p className="text-sm text-muted-foreground">暂无保存的模拟卷记录</p>
        <p className="text-xs text-muted-foreground/60 mt-1">在模拟考试暂停时点击"保存到档案"即可收藏</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="paper-card p-4">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-bold text-foreground">{item.title}</h3>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-xs text-muted-foreground">{formatDate(item.savedAt)}</span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock size={11} />
                  {formatDuration(item.timeSpent)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {item.questions.filter((q) => q.userAnswer.trim()).length}/{item.questions.length} 已答
                </span>
              </div>
            </div>
            <button
              onClick={() => handleDelete(item.id)}
              className="shrink-0 rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
              title="删除"
            >
              <Trash2 size={14} />
            </button>
          </div>

          <button
            onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
            className="flex items-center gap-1.5 text-xs font-medium text-gold hover:bg-gold/5 rounded-lg px-2 py-1 transition-colors"
          >
            <span>{expandedId === item.id ? '收起详情' : '展开详情'}</span>
            <ChevronDown size={12} className={`transition-transform ${expandedId === item.id ? 'rotate-180' : ''}`} />
          </button>

          <div className={`grid transition-all duration-300 ${expandedId === item.id ? 'mt-3 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
            <div className="overflow-hidden space-y-3">
              {item.questions.map((q, i) => (
                <div key={i} className="rounded-lg border bg-background p-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">{q.question.type}</span>
                    <span className="text-[10px] text-muted-foreground">第 {i + 1} 题</span>
                  </div>
                  <p className="text-sm font-medium text-foreground mb-2">{q.question.question}</p>
                  {q.userAnswer && (
                    <div className="rounded bg-secondary/50 p-2 mb-2">
                      <p className="text-xs text-muted-foreground mb-0.5">我的作答：</p>
                      <p className="text-xs text-foreground/80">{q.userAnswer}</p>
                    </div>
                  )}
                  <div className="answer-panel p-2">
                    <p className="text-xs text-foreground/90 whitespace-pre-line">{q.question.answer}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const ArchiveView = ({ onHome }: ArchiveViewProps) => {
  const [tab, setTab] = useState<'single' | 'exam'>('single');

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3 }}
      className="flex h-screen flex-col bg-background"
    >
      <Navbar onHome={onHome} />

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-6">
          {/* Header */}
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
              <Archive size={24} className="text-primary" />
            </div>
            <h1 className="text-2xl font-bold font-serif-heading text-foreground mb-1">答题档案</h1>
            <p className="text-xs text-muted-foreground">查看和管理你保存的答题记录</p>
          </div>

          {/* Tabs */}
          <div className="mb-6 flex items-center justify-center gap-1 rounded-xl bg-secondary p-1">
            <button
              onClick={() => setTab('single')}
              className={`flex-1 flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                tab === 'single'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <MessageSquare size={15} />
              单题模式
            </button>
            <button
              onClick={() => setTab('exam')}
              className={`flex-1 flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                tab === 'exam'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <FileText size={15} />
              模拟卷模式
            </button>
          </div>

          {tab === 'single' ? <SingleQuestionList /> : <ExamList />}
        </div>
      </div>
    </motion.div>
  );
};

export default ArchiveView;
