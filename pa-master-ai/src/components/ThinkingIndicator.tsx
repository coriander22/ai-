interface ThinkingIndicatorProps {
  message?: string;
}

const ThinkingIndicator = ({ message = "专家 AI 正在构思您的问题……" }: ThinkingIndicatorProps) => {
  return (
    <div className="flex items-center gap-3 animate-slide-up">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
        <div className="flex gap-1">
          <span className="thinking-dot h-1.5 w-1.5 rounded-full bg-primary" />
          <span className="thinking-dot h-1.5 w-1.5 rounded-full bg-primary" />
          <span className="thinking-dot h-1.5 w-1.5 rounded-full bg-primary" />
        </div>
      </div>
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
};

export default ThinkingIndicator;
