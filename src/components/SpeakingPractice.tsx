import { useState, useEffect, useRef } from 'react';
import { User } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, Square, Volume2, Sparkles, RefreshCcw, ChevronRight, MessageSquare, BookOpen } from 'lucide-react';
import { cn } from '../lib/utils';
import { generateSpeechAudio, generatePhoneticBreakdown, generatePronunciationFeedback } from '../lib/ai';
import ReactMarkdown from 'react-markdown';

// Web Speech API Types
interface SpeechRecognitionEvent extends Event {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

export function SpeakingPractice({ user }: { user: User }) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [phonetics, setPhonetics] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [playingAudio, setPlayingAudio] = useState(false);
  
  // Hardcoded target phrase for the demo
  const targetPhrase = "¡Hola! ¿Cómo estás hoy?"; 
  const targetLanguage = "Spanish";

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'es-ES'; // Spanish

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        handleProcessResult(text);
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error('Speech recognition error', event.error);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const startRecording = () => {
    if (recognitionRef.current) {
      setTranscript('');
      setFeedback(null);
      setIsRecording(true);
      recognitionRef.current.start();
    } else {
      alert('Speech recognition is not supported in this browser.');
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleProcessResult = async (text: string) => {
    setIsLoading(true);
    try {
      const res = await generatePronunciationFeedback(targetPhrase, text, targetLanguage);
      setFeedback(res || 'Great effort!');
    } catch (err) {
      console.error(err);
    }
    setIsLoading(false);
  };

  const handlePlayModelAudio = async () => {
    if (playingAudio) return;
    setPlayingAudio(true);
    try {
      const base64 = await generateSpeechAudio(targetPhrase);
      if (base64) {
        const audio = new Audio(`data:audio/wav;base64,${base64}`);
        audio.play();
        audio.onended = () => setPlayingAudio(false);
      }
    } catch (err) {
      console.error(err);
      setPlayingAudio(false);
    }
  };

  const loadPhonetics = async () => {
    if (phonetics) return;
    setIsLoading(true);
    try {
      const res = await generatePhoneticBreakdown(targetPhrase, targetLanguage);
      setPhonetics(res || 'Phonetic breakdown unavailable.');
    } catch (err) {
      console.error(err);
    }
    setIsLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-12">
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase tracking-widest">
          <Sparkles className="w-3 h-3" />
          Pronunciation Lab
        </div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Speaking Practice</h1>
        <p className="text-slate-500 font-medium">Record yourself saying the target phrase and get instant AI feedback on your pronunciation.</p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-12 flex flex-col items-center text-center space-y-8 bg-slate-50/30">
          <div className="space-y-2">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Target Phrase</p>
            <h2 className="text-4xl font-bold text-slate-900 tracking-tight">{targetPhrase}</h2>
          </div>

          <div className="flex gap-4">
            <button 
              onClick={handlePlayModelAudio}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all",
                playingAudio ? "bg-blue-600 text-white shadow-lg shadow-blue-100" : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm"
              )}
            >
              <Volume2 className="w-5 h-5" />
              Listen to Model
            </button>
            <button 
              onClick={loadPhonetics}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 transition-all shadow-sm"
            >
              <BookOpen className="w-5 h-5" />
              Phonetic Breakdown
            </button>
          </div>
        </div>

        <div className="p-12 border-t border-slate-100 flex flex-col items-center space-y-8">
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={isRecording ? stopRecording : startRecording}
              className={cn(
                "w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-2xl relative z-10",
                isRecording 
                  ? "bg-red-600 text-white shadow-red-200" 
                  : "bg-blue-600 text-white shadow-blue-200"
              )}
            >
              {isRecording ? <Square className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </motion.button>
            {isRecording && (
              <motion.div 
                initial={{ scale: 1, opacity: 0.5 }}
                animate={{ scale: 1.8, opacity: 0 }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="absolute inset-0 bg-red-400 rounded-full -z-0"
              />
            )}
          </div>

          <div className="text-center">
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">
              {isRecording ? "Listening..." : "Click to Start Recording"}
            </p>
            <p className="text-sm text-slate-500">Practice makes perfect. Don't worry about mistakes!</p>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {(transcript || isLoading || feedback || phonetics) && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            {transcript && (
              <div className="bg-white p-8 rounded-3xl border border-slate-200 space-y-4">
                <div className="flex items-center gap-3 text-slate-900 font-bold">
                  <MessageSquare className="w-5 h-5 text-blue-600" />
                  Your Attempt
                </div>
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-lg font-medium text-slate-700 italic">
                  "{transcript}"
                </div>
              </div>
            )}

            {(isLoading || feedback || phonetics) && (
              <div className="bg-slate-900 p-8 rounded-3xl text-white space-y-6">
                <div className="flex items-center gap-3 font-bold">
                  <Sparkles className="w-5 h-5 text-blue-400" />
                  AI Analysis
                </div>
                
                {isLoading ? (
                  <div className="flex items-center gap-3 py-4">
                    <RefreshCcw className="w-5 h-5 animate-spin text-blue-400" />
                    <span className="text-slate-400 font-medium">Computing feedback...</span>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {feedback && (
                      <div className="prose prose-invert prose-sm max-w-none text-slate-300">
                        <ReactMarkdown>{feedback}</ReactMarkdown>
                      </div>
                    )}
                    {phonetics && !feedback && (
                      <div className="prose prose-invert prose-sm max-w-none text-slate-300">
                         <ReactMarkdown>{phonetics}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
