import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Languages, Sparkles, Volume2, ChevronRight, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { generateFoundations, generateSpeechAudio } from '../lib/ai';

interface AlphabetItem {
  char: string;
  phonetic: string;
  example: string;
}

interface GreetingItem {
  phrase: string;
  translation: string;
  usage: string;
}

interface FoundationsData {
  alphabet: AlphabetItem[];
  greetings: GreetingItem[];
}

export function Foundations({ user, targetLanguage, onComplete }: { user: User; targetLanguage: string; onComplete: () => void }) {
  const [data, setData] = useState<FoundationsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'alphabet' | 'greetings'>('alphabet');
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const res = await generateFoundations(targetLanguage);
      setData(res);
      setLoading(false);
    }
    load();
  }, [targetLanguage]);

  const handlePlayAudio = async (text: string) => {
    if (playingAudio === text) return;
    setPlayingAudio(text);
    try {
      const base64 = await generateSpeechAudio(text);
      if (base64) {
        const audio = new Audio(`data:audio/wav;base64,${base64}`);
        audio.play();
        audio.onended = () => setPlayingAudio(null);
      }
    } catch (err) {
      console.error(err);
      setPlayingAudio(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-4">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium">Generating your foundational guide...</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-12">
      <div className="space-y-6 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-xs font-bold uppercase tracking-widest">
          <Sparkles className="w-3 h-3" />
          First Steps
        </div>
        <h1 className="text-4xl font-bold text-slate-900 tracking-tight">The {targetLanguage} Foundations</h1>
        <p className="text-slate-500 max-w-xl mx-auto">Master the basics before you dive into conversation. Learn the sounds and the most essential greetings.</p>
      </div>

      <div className="flex justify-center bg-white p-1 rounded-xl border border-slate-200 shadow-sm w-fit mx-auto">
        <button 
          onClick={() => setActiveTab('alphabet')}
          className={cn(
            "px-8 py-3 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
            activeTab === 'alphabet' ? "bg-slate-900 text-white shadow-lg" : "text-slate-500 hover:text-slate-700"
          )}
        >
          <BookOpen className="w-4 h-4" />
          The Alphabet
        </button>
        <button 
          onClick={() => setActiveTab('greetings')}
          className={cn(
            "px-8 py-3 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
            activeTab === 'greetings' ? "bg-slate-900 text-white shadow-lg" : "text-slate-500 hover:text-slate-700"
          )}
        >
          <Languages className="w-4 h-4" />
          Basic Greetings
        </button>
      </div>

      <div className="min-h-[400px]">
        <AnimatePresence mode="wait">
          {activeTab === 'alphabet' ? (
            <motion.div 
              key="alphabet"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4"
            >
              {data.alphabet.map((item, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-blue-200 transition-all group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-12 h-12 bg-blue-50 rounded-bl-3xl -mr-4 -mt-4 transition-all group-hover:scale-150 opacity-50" />
                  <div className="relative z-10 space-y-3">
                    <div className="text-3xl font-bold text-slate-900">{item.char}</div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Phonetic</p>
                      <p className="text-sm font-semibold text-slate-700">/{item.phonetic}/</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Example</p>
                      <p className="text-xs text-slate-500">{item.example}</p>
                    </div>
                    <button 
                      onClick={() => handlePlayAudio(item.char)}
                      className={cn(
                        "p-2 rounded-lg transition-all",
                        playingAudio === item.char ? "bg-blue-600 text-white" : "bg-slate-50 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                      )}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div 
              key="greetings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {data.greetings.map((item, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-blue-200 transition-all">
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-slate-900">{item.phrase}</h3>
                    <p className="text-slate-500">{item.translation}</p>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Usage</p>
                      <p className="text-xs font-medium text-slate-600">{item.usage}</p>
                    </div>
                    <button 
                      onClick={() => handlePlayAudio(item.phrase)}
                      className={cn(
                        "p-4 rounded-xl transition-all shadow-sm",
                        playingAudio === item.phrase ? "bg-blue-600 text-white shadow-blue-200" : "bg-white border border-slate-100 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                      )}
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex justify-center pt-8 border-t border-slate-100">
        <button 
          onClick={onComplete}
          className="bg-blue-600 text-white px-12 py-5 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center gap-3"
        >
          I've Mastered the Basics
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
