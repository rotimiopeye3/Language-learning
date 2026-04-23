import { ReactNode } from 'react';
import { Globe, ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  targetLanguage: string;
  setTargetLanguage: (lang: string) => void;
}

export function Layout({ children, activeTab, setActiveTab, targetLanguage, setTargetLanguage }: LayoutProps) {
  const languages = ['Spanish', 'French', 'German', 'Italian', 'Japanese', 'Chinese'];

  return (
    <div className="w-full h-screen bg-slate-50 text-slate-900 font-sans flex flex-col overflow-hidden">
      {/* Header Navigation - Clean Utility Pattern */}
      <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">L</div>
            <span className="font-bold text-xl tracking-tight text-slate-800">LingoAI</span>
          </div>
          <nav className="flex gap-6 text-sm font-medium text-slate-500">
            {[
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'chat', label: 'AI Tutor' },
              { id: 'lessons', label: 'Lessons' },
              { id: 'vocabulary', label: 'Vocabulary' }
            ].map(item => (
              <button 
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "h-16 flex items-center transition-colors border-b-2",
                  activeTab === item.id 
                    ? "text-blue-600 border-blue-600" 
                    : "text-slate-500 border-transparent hover:text-slate-800"
                )}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Language Switcher */}
          <div className="relative group">
            <button className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-100 transition-all cursor-pointer">
              <Globe className="w-4 h-4 text-blue-600" />
              {targetLanguage}
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
            <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all z-50">
              <div className="p-2 space-y-1">
                {languages.map(lang => (
                  <button 
                    key={lang}
                    onClick={() => setTargetLanguage(lang)}
                    className={cn(
                      "w-full text-left px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                      targetLanguage === lang ? "bg-blue-50 text-blue-600" : "text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="h-8 w-px bg-slate-200 mx-2" />

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold">Alex Rivera</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden">
              <img src="https://i.pravatar.cc/100?img=12" alt="Avatar" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow flex overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>

      {/* Footer Status Bar */}
      <footer className="h-8 bg-slate-800 text-slate-400 px-6 flex items-center justify-between text-[10px] font-medium shrink-0">
        <div className="flex gap-4">
          <span>Session: 14m 22s</span>
          <span>Words Learned: 8</span>
          <span>Accuracy: 92%</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
          <span>AI Engine: Gemini 3 Flash</span>
        </div>
      </footer>
    </div>
  );
}
