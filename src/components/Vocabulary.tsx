import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { Search, RotateCcw, ThumbsUp, ThumbsDown, Book, Volume2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface Word {
  id: string;
  word: string;
  meaning: string;
  example: string;
  nextReview: string;
  userId: string;
}

const initialWords = [
  { id: '1', word: 'Desafío', meaning: 'Challenge', example: 'Superar un desafío es gratificante.', nextReview: 'Today' },
  { id: '2', word: 'Propósito', meaning: 'Purpose / Resolution', example: 'Mi propósito es aprender español.', nextReview: 'Today' },
  { id: '3', word: 'Alcanzar', meaning: 'To reach / achieve', example: 'Quiero alcanzar la fluidez.', nextReview: 'Tomorrow' },
];

export function Vocabulary({ user, targetLanguage }: { user: User; targetLanguage: string }) {
  const [words, setWords] = useState<Word[]>([]);
  const [isFlipped, setIsFlipped] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [studyMode, setStudyMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const q = query(
      collection(db, 'vocabulary'),
      where('userId', '==', user.uid),
      where('language', '==', targetLanguage)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Word[];
      setWords(msgs.length > 0 ? msgs : initialWords as any);
    });

    return () => unsubscribe();
  }, [user]);

  const filteredWords = words.filter(w => 
    w.word.toLowerCase().includes(searchTerm.toLowerCase()) || 
    w.meaning.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = [
    { label: 'Saved', value: 142, color: 'text-slate-900 border-r border-slate-100' },
    { label: 'Review', value: 12, color: 'text-orange-600 border-r border-slate-100' },
    { label: 'Mastery', value: '82%', color: 'text-green-600' },
  ];

  const currentWord = words[currentIndex % words.length];

  return (
    <div className="max-w-7xl mx-auto p-8 space-y-12">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
        <div className="space-y-6">
          <h1 className="text-3xl font-bold text-slate-900">Vocabulary</h1>
          <div className="flex bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            {stats.map(s => (
              <div key={s.label} className={cn("px-8 py-4 flex flex-col items-center", s.color)}>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{s.label}</p>
                <p className="text-xl font-bold tracking-tight">{s.value}</p>
              </div>
            ))}
          </div>
        </div>
        {!studyMode && (
          <button 
            onClick={() => setStudyMode(true)}
            className="bg-blue-600 text-white px-8 py-4 rounded-lg font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-100 flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Session Review
          </button>
        )}
      </div>

      {!studyMode ? (
        <div className="space-y-8">
          <div className="relative max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter your collection..." 
              className="w-full bg-white border border-slate-200 pl-12 pr-6 py-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm text-sm"
            />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">Source Term</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">Definition</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">Context</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredWords.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-slate-900">{w.word}</span>
                        <button className="text-slate-300 hover:text-blue-500 opacity-0 group-hover:opacity-100 transition-all">
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-sm text-slate-600 font-medium">{w.meaning}</td>
                    <td className="px-6 py-5 text-slate-400 italic text-xs max-w-xs truncate">"{w.example}"</td>
                    <td className="px-6 py-5 text-right">
                      <span className={cn(
                        "px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-tighter",
                        w.nextReview === 'Today' ? "bg-orange-50 text-orange-600 border border-orange-100" : "bg-slate-50 text-slate-500 border border-slate-100"
                      )}>
                        {w.nextReview}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto flex flex-col items-center gap-12">
          <div className="flex items-center gap-8 w-full">
            <button onClick={() => setStudyMode(false)} className="text-xs font-bold text-slate-400 hover:text-slate-900 uppercase tracking-widest transition-colors">Exit Review</button>
            <div className="flex-grow flex items-center gap-4">
              <div className="flex-grow h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-600 transition-all duration-500" 
                  style={{ width: `${((currentIndex) / words.length) * 100}%` }}
                ></div>
              </div>
              <span className="text-[10px] font-bold text-slate-400 tracking-widest">
                {currentIndex + 1} / {words.length}
              </span>
            </div>
          </div>

          {/* Flashcard */}
          <div 
            className="w-full h-[450px] perspective-1000 group cursor-pointer"
            onClick={() => setIsFlipped(!isFlipped)}
          >
            <motion.div 
              className="relative w-full h-full preserve-3d duration-700"
              initial={false}
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 25 }}
            >
              {/* Front */}
              <div className="absolute inset-0 backface-hidden bg-white border border-slate-200 rounded-2xl shadow-xl flex flex-col items-center justify-center p-12 text-center overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                   <Book className="w-32 h-32" />
                </div>
                <h2 className="text-5xl font-bold text-slate-900 mb-4 tracking-tight">{currentWord.word}</h2>
                <div className="inline-flex items-center gap-2 text-blue-500 font-bold text-xs uppercase tracking-widest mt-4">
                  <RotateCcw className="w-4 h-4" />
                  Flip to see meaning
                </div>
              </div>

              {/* Back */}
              <div 
                className="absolute inset-0 backface-hidden bg-slate-900 border border-slate-800 rounded-2xl shadow-xl flex flex-col items-center justify-center p-12 text-center text-white"
                style={{ transform: 'rotateY(180deg)' }}
              >
                <div className="space-y-8 w-full">
                  <div>
                    <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest mb-2">Translation</p>
                    <h2 className="text-4xl font-bold tracking-tight">{currentWord.meaning}</h2>
                  </div>
                  <div className="p-6 bg-white/5 rounded-xl border border-white/10 text-left">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Usage Example</p>
                    <p className="text-lg italic font-medium leading-relaxed">{currentWord.example}</p>
                  </div>
                </div>
                <div className="mt-8 flex items-center gap-2 text-slate-500 font-bold text-[10px] uppercase tracking-widest">
                   <RotateCcw className="w-3 h-3" />
                   Review Original
                </div>
              </div>
            </motion.div>
          </div>

          <div className="flex gap-4 w-full">
            <button 
              onClick={(e) => { e.stopPropagation(); setCurrentIndex(p => p + 1); setIsFlipped(false); }}
              className="flex-1 bg-white text-red-600 py-6 rounded-xl border border-slate-200 hover:border-red-200 hover:bg-red-50/30 transition-all flex flex-col items-center gap-3 shadow-sm"
            >
              <ThumbsDown className="w-6 h-6" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Needs Practice</span>
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); setCurrentIndex(p => p + 1); setIsFlipped(false); }}
              className="flex-1 bg-white text-green-600 py-6 rounded-xl border border-slate-200 hover:border-green-200 hover:bg-green-50/30 transition-all flex flex-col items-center gap-3 shadow-sm"
            >
              <ThumbsUp className="w-6 h-6" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Mastered</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
