import { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Info, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { saveSingleQuestion } from '@/lib/archive';
import { ExamQuestion } from '@/components/ExamPaper';

interface QuestionCardProps {
  data: {
    title?: string;
    content?: string;
    material?: string;
    questions?: string;
    source?: string;
    topic?: string;
    notification?: string;
  };
}

const QuestionCard = ({ data }: QuestionCardProps) => {
  const [userAnswer, setUserAnswer] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  // Generate a stable ID for this question instance to allow updates
  const [questionId] = useState(() => crypto.randomUUID());

  const handleSave = () => {
    // Construct ExamQuestion object
    const q: ExamQuestion = {
        id: questionId, 
        type: data.source?.includes("名词解释") ? "名词解释" : "简答题", // Infer type or default
        question: data.title || data.content || "未命名题目",
        answer: "暂无标准答案", // Placeholder as we don't have the answer
    };

    saveSingleQuestion(q, userAnswer);
    setIsSaved(true);
    toast.success("已保存到答题档案");
  };

  return (
    <Card className="w-full max-w-[80%] border-l-4 border-l-primary shadow-sm overflow-hidden">
      {data.notification && (
        <div className="bg-muted/50 px-4 py-2 text-xs text-muted-foreground flex items-center gap-2 border-b">
          <Info className="h-3 w-3" />
          {data.notification}
        </div>
      )}
      
      <CardHeader className="pb-2 pt-4">
        <div className="flex justify-between items-start gap-4">
          <h3 className="font-semibold text-lg leading-tight">
             {data.title || "题目"}
          </h3>
          {data.topic && (
            <Badge variant="outline" className="shrink-0 text-xs">
              {data.topic}
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="pb-4 text-sm leading-relaxed whitespace-pre-wrap">
        {data.material && data.questions ? (
          <div className="flex flex-col gap-6 pt-2">
            <div className="bg-muted/30 p-4 rounded-lg border text-muted-foreground/90 relative mt-2">
               <div className="absolute -top-2.5 left-3 bg-background px-2 text-xs font-semibold text-primary uppercase tracking-wider border rounded-full">
                 案例材料
               </div>
               {data.material}
            </div>
            
            <div className="space-y-2">
               <div className="flex items-center gap-2 font-semibold text-foreground">
                  <div className="w-1 h-4 bg-primary rounded-full" />
                  案例设问
               </div>
               <div className="pl-3 border-l-2 border-muted ml-0.5">
                 {data.questions}
               </div>
            </div>
          </div>
        ) : (
           data.content
        )}
      </CardContent>

      <div className="px-6 pb-4">
        <Textarea
          placeholder="在此输入您的答案……"
          className="min-h-[100px] resize-none bg-muted/20 focus:bg-background transition-colors"
          value={userAnswer}
          onChange={(e) => {
            setUserAnswer(e.target.value);
            if (isSaved) setIsSaved(false);
          }}
        />
      </div>
      
      <CardFooter className="pt-2 pb-4 flex justify-between items-center bg-muted/10 border-t px-6">
        {data.source ? (
          <Badge variant="secondary" className="text-xs font-normal">
            来源: {data.source}
          </Badge>
        ) : (
           <span /> 
        )}

        <div className="flex gap-2">
           <Button 
            variant="outline" 
            size="sm" 
            className="h-8 gap-1.5"
            onClick={handleSave}
            disabled={!userAnswer.trim()}
           >
             <Save className="h-3.5 w-3.5" />
             {isSaved ? "再次保存" : "保存答案"}
           </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default QuestionCard;
