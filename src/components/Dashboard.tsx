import { User } from 'firebase/auth';
import { Play, Book, TrendingUp, Calendar, ArrowRight, Mic, Sparkles, ChevronRight, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  user: User;
  targetLanguage: string;
  setActiveTab: (tab: string) => void;
}

export function Dashboard({ user, targetLanguage, setActiveTab }: DashboardProps) {
  return (
    <div className="p-8 space-y-10 max-w-7xl mx-auto">
      {/* Onboarding Alert */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-blue-600 rounded-2xl p-6 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-blue-100"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-white">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg">New to {targetLanguage}?</h3>
            <p className="text-blue-100/80 text-sm font-medium">Start with the basics: Alphabet and Greetings in {targetLanguage} before your first conversation.</p>
          </div>
        </div>
        <button 
          onClick={() => setActiveTab('foundations')}
          className="bg-white text-blue-600 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-50 transition-all whitespace-nowrap shadow-sm"
        >
          Begin {targetLanguage} Foundations <ChevronRight className="w-4 h-4" />
        </button>
      </motion.div>

      {/* Welcome Section */}
      <section className="flex flex-col md:flex-row gap-8 items-start">
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-slate-900 mb-1">Welcome back, {user.displayName?.split(' ')[0]}!</h1>
          <p className="text-slate-500 font-medium">Continue your journey to fluency. Your current streak is 7 days.</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center min-w-[120px]">
            <span className="text-2xl font-bold text-blue-600 tracking-tight">842</span>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Total XP</span>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center min-w-[120px]">
            <span className="text-2xl font-bold text-orange-500 tracking-tight">14</span>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Day Streak</span>
          </div>
        </div>
      </section>

      {/* Primary Action Card - Redesigned to be more "Utility" */}
      <div 
        className="relative overflow-hidden bg-white border border-slate-200 rounded-2xl p-8 flex flex-col md:flex-row items-center gap-10 shadow-sm group cursor-pointer hover:border-blue-300 transition-all"
        onClick={() => setActiveTab('chat')}
      >
        <div className="flex-1 space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full text-[10px] font-bold text-blue-600 uppercase tracking-widest">
            <Play className="w-3 h-3 fill-current" />
            Resume Practice
          </div>
          <h2 className="text-3xl font-bold text-slate-900 leading-tight">Conversation with Elena</h2>
          <p className="text-slate-500 font-medium max-w-lg">Topic: "Ordering coffee in Madrid" — Master the nuances of ordering in a busy Spanish cafe.</p>
          <div className="flex items-center gap-4">
            <button className="bg-blue-600 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
              Start Session <ArrowRight className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-slate-400">12% Lesson Mastery</span>
          </div>
        </div>
        <div className="w-48 h-48 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-center relative shrink-0">
           <img src="https://i.pravatar.cc/200?img=5" alt="AI Agent" className="w-full h-full object-cover rounded-2xl opacity-80" />
           <div className="absolute inset-0 bg-blue-600/5 rounded-2xl group-hover:bg-transparent transition-colors"></div>
        </div>
      </div>

      {/* Secondary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-64">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Book className="w-4 h-4 text-blue-600" />
                Next Lesson
              </h3>
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase">Unit 4</span>
            </div>
            <p className="font-bold text-slate-900 text-lg">The Subjunctive Mood</p>
            <p className="text-sm text-slate-500 mt-1">Intermediate Spanish Mastery</p>
          </div>
          <button 
            onClick={() => setActiveTab('lessons')}
            className="w-full py-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-100 transition-colors"
          >
            Start Lesson
          </button>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-64 hover:border-indigo-200 transition-all cursor-pointer group" onClick={() => setActiveTab('chat')}>
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Mic className="w-4 h-4 text-indigo-600" />
                Practice Lab
              </h3>
              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase">Live</span>
            </div>
            <p className="font-bold text-slate-900 text-lg">Speaking & Chat</p>
            <p className="text-sm text-slate-500 mt-1">Converse with Elena and get real-time feedback.</p>
          </div>
          <button className="w-full py-3 rounded-lg bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 transition-colors">
            Start Practice
          </button>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-64">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Calendar className="w-4 h-4 text-purple-600" />
                Vocabulary
              </h3>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">12 New</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {['Desafío', 'Propósito', 'Alcanzar'].map((word) => (
                <span key={word} className="px-2.5 py-1 bg-slate-50 text-slate-600 rounded-lg text-xs font-semibold border border-slate-100">
                  {word}
                </span>
              ))}
              <span className="px-2.5 py-1 bg-slate-50 text-slate-400 rounded-lg text-xs font-semibold border border-slate-100 italic">+9 more</span>
            </div>
          </div>
          <button 
            onClick={() => setActiveTab('vocabulary')}
            className="w-full py-3 rounded-lg bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition-colors"
          >
            Review Flashcards
          </button>
        </div>
      </div>
    </div>
  );
}
