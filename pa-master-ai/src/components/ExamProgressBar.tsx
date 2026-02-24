import { ExamQuestion } from '@/components/ExamPaper';

interface Section {
  type: string;
  label: string;
  count: number;
  start: number;
}

interface ExamProgressBarProps {
  sections: Section[];
  answeredMap: Record<string, boolean>;
  questions: ExamQuestion[];
}

const ExamProgressBar = ({ sections, answeredMap, questions }: ExamProgressBarProps) => {
  const scrollToQuestion = (questionId: string) => {
    const el = document.getElementById(`question-${questionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Brief highlight
      el.classList.add('ring-2', 'ring-primary/40');
      setTimeout(() => el.classList.remove('ring-2', 'ring-primary/40'), 1500);
    }
  };

  return (
    <div className="space-y-2.5">
      {sections.map((section) => {
        const sectionQuestions = questions.slice(section.start, section.start + section.count);
        const sectionAnswered = sectionQuestions.filter((q) => answeredMap[q.id]).length;

        return (
          <div key={section.type} className="flex items-center gap-2">
            <span className="w-16 shrink-0 text-xs font-medium text-muted-foreground truncate">
              {section.label}
            </span>
            <div className="flex items-center gap-1">
              {sectionQuestions.map((q, i) => {
                const isAnswered = answeredMap[q.id];
                return (
                  <button
                    key={q.id}
                    onClick={() => scrollToQuestion(q.id)}
                    title={`第 ${section.start + i + 1} 题${isAnswered ? '（已答）' : '（未答）'}`}
                    className={`h-6 w-6 rounded-md text-[10px] font-bold transition-all duration-200 hover:scale-110 ${
                      isAnswered
                        ? 'bg-green-500 text-white shadow-sm shadow-green-500/30'
                        : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
                    }`}
                  >
                    {section.start + i + 1}
                  </button>
                );
              })}
            </div>
            <span className="text-[10px] font-mono text-muted-foreground ml-1">
              {sectionAnswered}/{section.count}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default ExamProgressBar;
