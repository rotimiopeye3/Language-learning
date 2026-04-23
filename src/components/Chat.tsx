import { useState, useEffect, useRef } from 'react';
import { User } from 'firebase/auth';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  Timestamp,
  doc,
  setDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { generateChatResponse } from '../lib/ai';
import { Send, Sparkles, Languages, ChevronRight, Info, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { cn } from '../lib/utils';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  createdAt: any;
  correction?: {
    original: string;
    corrected: string;
    explanation: string;
    alternative: string;
  };
}

export function Chat({ user, targetLanguage }: { user: User; targetLanguage: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedCorrection, setSelectedCorrection] = useState<Message['correction'] | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const level = 'Intermediate';

  useEffect(() => {
    const conversationId = `conv_${user.uid}`;
    const q = query(
      collection(db, `conversations/${conversationId}/messages`),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isTyping) return;

    const conversationId = `conv_${user.uid}`;
    const userText = inputText;
    setInputText('');
    setIsTyping(true);

    try {
      await addDoc(collection(db, `conversations/${conversationId}/messages`), {
        sender: 'user',
        text: userText,
        createdAt: serverTimestamp()
      });

      await setDoc(doc(db, 'conversations', conversationId), {
        userId: user.uid,
        lastMessage: userText,
        language: targetLanguage,
        difficulty: level,
        createdAt: serverTimestamp()
      }, { merge: true });

      const history = messages.map(m => ({ role: m.sender, text: m.text }));
      history.push({ role: 'user', text: userText });
      const aiResponse = await generateChatResponse(history, targetLanguage, level);

      let cleanedResponse = aiResponse || '';
      let correctionData = null;

      try {
        const jsonMatch = cleanedResponse.match(/\{[\s\S]*"correction"[\s\S]*\}/);
        if (jsonMatch) {
          const jsonStr = jsonMatch[0];
          const parsed = JSON.parse(jsonStr);
          correctionData = parsed.correction;
          cleanedResponse = cleanedResponse.replace(jsonStr, '').trim();
        }
      } catch (err) {
        console.error("Failed to parse correction JSON", err);
      }

      await addDoc(collection(db, `conversations/${conversationId}/messages`), {
        sender: 'ai',
        text: cleanedResponse,
        correction: correctionData,
        createdAt: serverTimestamp()
      });

    } catch (error) {
      console.error("Chat error:", error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-grow h-[calc(100vh-6rem)] overflow-hidden">
      {/* Left Side: Chat Interface */}
      <section className="flex-grow flex flex-col bg-white border-r border-slate-200">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 h-16 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold overflow-hidden">
              <img src="https://i.pravatar.cc/100?img=5" alt="Elena" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Elena</h3>
              <p className="text-xs text-green-600 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                AI Tutor Online
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <span className="text-xs bg-slate-200 px-2 py-1 rounded font-semibold text-slate-600 uppercase tracking-tighter">
              {level} {targetLanguage}
            </span>
            <button className="text-slate-400 hover:text-slate-600 transition-colors">⚙️</button>
          </div>
        </div>

        <div ref={scrollRef} className="flex-grow p-6 overflow-y-auto flex flex-col gap-6">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto space-y-4 opacity-40">
              <Sparkles className="w-12 h-12 text-blue-500" />
              <h3 className="text-lg font-bold">Ready to practice?</h3>
              <p className="text-sm">Start by sending a greeting in {targetLanguage}.</p>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex gap-4 max-w-[80%]",
                  msg.sender === 'user' ? "self-end flex-row-reverse" : "self-start"
                )}
              >
                <div className={cn(
                  "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-sm",
                  msg.sender === 'user' ? "bg-indigo-500" : "bg-blue-600"
                )}>
                  {msg.sender === 'user' ? 'ME' : 'AI'}
                </div>
                <div className={cn(
                   "p-4 rounded-2xl shadow-sm",
                   msg.sender === 'user' 
                    ? "bg-blue-600 text-white rounded-tr-none" 
                    : "bg-slate-100 text-slate-800 rounded-tl-none"
                )}>
                  <div className="text-sm leading-relaxed prose prose-sm prose-invert">
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
                  
                  {msg.correction && (
                    <div className="mt-3 bg-white border border-blue-100 rounded-xl p-3 flex flex-col gap-2 shadow-sm text-slate-900 cursor-pointer hover:border-blue-300 transition-colors"
                         onClick={() => setSelectedCorrection(msg.correction!)}>
                      <p className="text-[10px] font-bold text-blue-600 uppercase tracking-tighter flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Recommended Improvement
                      </p>
                      <p className="text-xs font-medium">"{msg.correction.corrected}"</p>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <div className="flex gap-4 max-w-[80%] self-start animate-pulse">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-200"></div>
              <div className="bg-slate-100 p-4 rounded-2xl rounded-tl-none w-24 h-12"></div>
            </div>
          )}
        </div>

        {/* Input Box */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 shrink-0">
          <form onSubmit={handleSendMessage} className="relative flex items-center">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Type your response in ${targetLanguage}...`}
              className="w-full p-4 pr-32 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white shadow-sm"
            />
            <div className="absolute right-2 flex gap-1">
              <button type="button" className="p-2 text-slate-400 hover:text-blue-600 transition-colors">🎤</button>
              <button 
                type="submit" 
                disabled={!inputText.trim() || isTyping}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-sm hover:bg-blue-700 disabled:opacity-50 transition-all"
              >
                Send
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Right Side: Learning Sidebar */}
      <aside className="w-80 bg-slate-50 flex flex-col overflow-hidden hidden lg:flex">
        {/* Daily Progress */}
        <div className="p-6 border-b border-slate-200">
          <div className="flex justify-between items-end mb-2">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Daily Goal</h4>
            <span className="text-[10px] font-bold text-slate-800">850 / 1000 XP</span>
          </div>
          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 w-[85%] transition-all duration-1000"></div>
          </div>
        </div>

        <div className="p-6 overflow-y-auto flex-grow flex flex-col gap-6">
          {/* Smart Correction Detail */}
          <AnimatePresence>
            {selectedCorrection ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-xl p-5 shadow-sm border border-slate-200"
              >
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-bold flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-[10px]">✓</span>
                    Grammar Insight
                  </h4>
                  <button onClick={() => setSelectedCorrection(null)} className="text-slate-300 hover:text-slate-600">✕</button>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter mb-1">Observation</p>
                    <p className="text-sm italic text-slate-600">"{selectedCorrection.original}"</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter mb-1">Analysis</p>
                    <p className="text-sm leading-snug">{selectedCorrection.explanation}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-tighter">Better Phrasing</p>
                    <p className="text-sm font-bold text-slate-800 mt-1">"{selectedCorrection.alternative}"</p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="bg-white rounded-xl p-6 border border-dashed border-slate-300 text-center">
                <Info className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  Corrections and grammar tips will appear here as we practice together.
                </p>
              </div>
            )}
          </AnimatePresence>

          {/* Next Lesson Promo - Compact Modern */}
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-5 text-white shadow-md relative overflow-hidden group">
            <div className="relative z-10">
              <h4 className="text-[10px] font-bold opacity-80 uppercase tracking-widest">Next Step</h4>
              <p className="text-lg font-bold mt-1">Public Transport</p>
              <p className="text-xs opacity-90 mt-1 mb-4">Metro, bus and train system mastery.</p>
              <button className="w-full py-2.5 bg-white text-blue-700 rounded-lg text-sm font-bold hover:bg-white/90 transition-colors shadow-sm">Start Now</button>
            </div>
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-110 transition-transform"></div>
          </div>

          {/* Saved Vocabulary Quick List */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Saved Words</h4>
              <button className="text-[10px] text-blue-600 font-bold uppercase">Manage</button>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {[
                { es: 'El Cruasán', en: 'Croissant' },
                { es: 'La Cuenta', en: 'The Bill' },
                { es: 'Propina', en: 'Tip' }
              ].map((item, i) => (
                <div key={i} className="bg-white p-3 rounded-lg border border-slate-200 flex justify-between items-center shadow-sm hover:border-slate-300 cursor-default">
                  <span className="text-sm font-semibold text-slate-700">{item.es}</span>
                  <span className="text-xs text-slate-400">{item.en}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

// Missing import fix
import { MessageCircle } from 'lucide-react';
