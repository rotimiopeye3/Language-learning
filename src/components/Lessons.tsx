import { useState } from 'react';
import { User } from 'firebase/auth';
import { motion } from 'motion/react';
import { BookOpen, Star, Lock, CheckCircle, ArrowRight, Play, Info } from 'lucide-react';
import { cn } from '../lib/utils';
import { generateLesson } from '../lib/ai';

const modules = [
  { id: '1', title: 'The Basics', desc: 'Greetings, personal pronouns, and essential verbs.', level: 'Beginner', lessons: 5, completed: 5 },
  { id: '2', title: 'Daily Life', desc: 'Family, hobbies, and simple daily routines.', level: 'Beginner', lessons: 8, completed: 3 },
  { id: '3', title: 'Travel & Dining', desc: 'Navigating airports, ordering food, and hotel talk.', level: 'Intermediate', lessons: 10, completed: 0, locked: false },
  { id: '4', title: 'Work & Office', desc: 'Business etiquette, interviews, and professional vocabulary.', level: 'Intermediate', lessons: 12, completed: 0, locked: true },
  { id: '5', title: 'Socializing', desc: 'Making friends, expressing opinions, and advanced storytelling.', level: 'Advanced', lessons: 15, completed: 0, locked: true },
];

export function Lessons({ user, targetLanguage }: { user: User; targetLanguage: string }) {
  const [selectedModule, setSelectedModule] = useState<any>(null);
  const [activeLesson, setActiveLesson] = useState<any>(null);
  const [loadingLesson, setLoadingLesson] = useState(false);

  const startLesson = async (module: any) => {
    setLoadingLesson(true);
    setSelectedModule(module);
    try {
      const lessonData = await generateLesson(targetLanguage, module.level, module.title);
      setActiveLesson(lessonData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingLesson(false);
    }
  };

  if (activeLesson) {
    return (
      <div className="max-w-5xl mx-auto p-8 space-y-8">
        <div className="flex items-center gap-4 text-sm">
          <button 
            onClick={() => setActiveLesson(null)}
            className="text-slate-400 hover:text-slate-900 font-bold transition-colors"
          >
            All Modules
          </button>
          <span className="text-slate-200">/</span>
          <span className="font-bold text-slate-800">{selectedModule.title}</span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="p-8 border-b border-slate-100 bg-slate-50/30">
            <h2 className="text-2xl font-bold text-slate-900">{activeLesson.title}</h2>
          </div>
          
          <div className="grid md:grid-cols-2 divide-x divide-slate-100">
            <div className="p-8 space-y-8">
              <section>
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                  <Star className="w-3.5 h-3.5 text-yellow-500 fill-current" />
                  Key Vocabulary
                </h3>
                <div className="space-y-4">
                  {activeLesson.vocabulary.map((v: any, i: number) => (
                    <div key={i} className="group cursor-default">
                      <div className="flex justify-between items-center mb-1">
                        <p className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{v.word}</p>
                        <p className="text-xs text-slate-500 font-medium">{v.meaning}</p>
                      </div>
                      <p className="text-xs text-slate-400 italic">"{v.example}"</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="p-8 space-y-10 bg-slate-50/20">
              <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Info className="w-3.5 h-3.5" />
                  Grammar Note
                </h3>
                <p className="text-slate-700 text-sm leading-relaxed">
                  {activeLesson.grammar}
                </p>
              </section>

              <section>
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Practice Drill</h3>
                <div className="p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
                  <p className="text-slate-800 font-medium text-sm leading-relaxed mb-6 whitespace-pre-line">
                    {activeLesson.exercise}
                  </p>
                  <button className="w-full bg-slate-900 text-white py-3 rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors">
                    Check My Answer
                  </button>
                </div>
              </section>
            </div>
          </div>
          
          <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
             <div className="flex items-center gap-3">
               {[1,2,3,4,5].map(i => (
                 <div key={i} className={cn("w-2 h-2 rounded-full", i === 1 ? "bg-blue-600" : "bg-slate-200")}></div>
               ))}
               <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest ml-4">Section 1 of 5</span>
             </div>
             <button className="bg-blue-600 text-white px-8 py-3 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-blue-700 shadow-sm transition-all">
               Next Section <ArrowRight className="w-4 h-4" />
             </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-8 space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Learning Path</h1>
          <p className="text-slate-500 font-medium mt-1">Structured modules to take you from amateur to fluent.</p>
        </div>
        <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
          {['Beginner', 'Intermediate', 'Advanced'].map(l => (
            <button 
              key={l}
              className={cn(
                "px-5 py-2 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all",
                l === 'Intermediate' ? "bg-slate-900 text-white shadow-md" : "text-slate-400 hover:text-slate-700"
              )}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {modules.map((m) => (
          <div
            key={m.id}
            className={cn(
              "p-6 rounded-xl border transition-all flex flex-col justify-between h-72",
              m.locked 
                ? "bg-slate-50 border-slate-100 grayscale opacity-40 shadow-none ring-0" 
                : "bg-white border-slate-200 shadow-sm hover:border-blue-200 hover:shadow-md"
            )}
          >
            <div>
              <div className="flex justify-between items-start mb-6">
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center shadow-sm",
                  m.completed === m.lessons ? "bg-green-50 text-green-600 border border-green-100" : "bg-blue-50 text-blue-600 border border-blue-100"
                )}>
                  {m.completed === m.lessons ? <CheckCircle className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
                </div>
                {m.locked && <Lock className="w-4 h-4 text-slate-400" />}
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">{m.title}</h3>
              <p className="text-slate-500 text-xs leading-relaxed line-clamp-2">{m.desc}</p>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {m.completed}/{m.lessons} Completed
                </span>
                <span className="text-[10px] font-bold text-slate-800">{Math.round((m.completed/m.lessons)*100)}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-6">
                <div className="h-full bg-blue-600 rounded-full transition-all duration-1000" style={{ width: `${(m.completed/m.lessons)*100}%` }}></div>
              </div>
              
              {!m.locked && (
                <button 
                  onClick={() => startLesson(m)}
                  className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-xs font-bold hover:bg-blue-700 transition-colors shadow-sm"
                >
                  {loadingLesson && selectedModule?.id === m.id ? 'Loading...' : 'Resume Module'}
                </button>
              )}
            </div>
          </div>
        ))}
        
        <div className="p-6 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center gap-4 opacity-30 h-72">
          <Lock className="w-8 h-8 text-slate-300" />
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">More content coming soon</p>
        </div>
      </div>
    </div>
  );
}
