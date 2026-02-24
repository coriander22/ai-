import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import LandingHero from '@/components/LandingHero';
import ChatView from '@/components/ChatView';
import ExamView from '@/components/ExamView';
import ArchiveView from '@/components/ArchiveView';

type ViewMode = 'landing' | 'chat' | 'exam' | 'archive';

const Index = () => {
  const [view, setView] = useState<ViewMode>('landing');

  return (
    <AnimatePresence mode="wait">
      {view === 'landing' && (
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.3 }}
        >
          <LandingHero
            onSelectChat={() => setView('chat')}
            onSelectExam={() => setView('exam')}
            onSelectArchive={() => setView('archive')}
          />
        </motion.div>
      )}
      {view === 'chat' && (
        <ChatView key="chat" onHome={() => setView('landing')} onStartExam={() => setView('exam')} />
      )}
      {view === 'exam' && (
        <ExamView key="exam" onHome={() => setView('landing')} />
      )}
      {view === 'archive' && (
        <ArchiveView key="archive" onHome={() => setView('landing')} />
      )}
    </AnimatePresence>
  );
};

export default Index;
