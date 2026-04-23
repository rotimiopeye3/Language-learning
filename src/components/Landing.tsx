import { motion } from 'motion/react';
import { Globe, Zap, Shield, Sparkles } from 'lucide-react';

interface LandingProps {
  onSignIn: () => void;
}

export function Landing({ onSignIn }: LandingProps) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] overflow-x-hidden">
      {/* Hero Section */}
      <nav className="p-8 flex justify-between items-center max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold">L</div>
          <span className="text-2xl font-bold tracking-tight">LingoAI</span>
        </div>
        <button 
          onClick={onSignIn}
          className="bg-white px-6 py-2 rounded-full border border-slate-200 font-semibold hover:bg-slate-50 transition-colors shadow-sm"
        >
          Sign In
        </button>
      </nav>

      <main className="max-w-7xl mx-auto px-8 pt-20 pb-32">
        <div className="grid lg:grid-template-columns-[1.2fr_1fr] gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-full border border-blue-100 text-blue-700 font-medium text-sm mb-6">
              <Sparkles className="w-4 h-4" />
              <span>Next Generation Language Learning</span>
            </div>
            <h1 className="text-7xl font-bold tracking-tight text-slate-900 leading-[1.1] mb-8">
              Speak any language <br /> 
              <span className="text-blue-600">with confidence.</span>
            </h1>
            <p className="text-xl text-slate-600 leading-relaxed mb-10 max-w-xl">
              Master new languages through real-time AI conversations, instant grammar corrections, and structured personalized lessons.
            </p>
            <div className="flex items-center gap-4">
              <button 
                onClick={onSignIn}
                className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-200"
              >
                Start Learning Now
              </button>
              <div className="flex -space-x-4">
                {[1,2,3,4].map(i => (
                  <div key={i} className="w-12 h-12 rounded-full border-4 border-white bg-slate-200 overflow-hidden">
                    <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="User" />
                  </div>
                ))}
                <div className="w-12 h-12 rounded-full border-4 border-white bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">
                  +2k
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, type: "spring" }}
            className="relative"
          >
            <div className="bg-white p-6 rounded-[2.5rem] shadow-2xl shadow-blue-100 border border-slate-100 rotate-3">
              <div className="bg-slate-50 rounded-2xl p-6 mb-4">
                <p className="text-sm font-medium text-slate-400 mb-2">User</p>
                <p className="text-slate-800 font-medium">¿Cómo se dice "I am learning" en español?</p>
              </div>
              <div className="bg-blue-600 text-white rounded-2xl p-6 ml-12">
                <p className="text-sm font-medium opacity-70 mb-2">LingoAI</p>
                <p className="font-medium">Se dice "Estoy aprendiendo". ¡Excelente pregunta! ¿Quieres practicar una frase?</p>
              </div>
              <div className="mt-8 p-4 border border-blue-100 bg-blue-50 rounded-2xl flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-blue-900 text-sm">Grammar Hack</p>
                  <p className="text-blue-700 text-xs text-opacity-80">"Estoy" + "-endo" for continuous actions.</p>
                </div>
              </div>
            </div>
            
            {/* Floating Accents */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-yellow-200 rounded-full blur-3xl opacity-30"></div>
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-blue-200 rounded-full blur-3xl opacity-30"></div>
          </motion.div>
        </div>

        {/* Features Row */}
        <div className="grid md:grid-template-columns-3 gap-8 mt-32">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-6">
              <Globe className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-4">Native Immersion</h3>
            <p className="text-slate-600">Chat with AI that understands cultural nuances and local slang in 50+ languages.</p>
          </div>
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center text-green-600 mb-6">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-4">Mistake-Proof</h3>
            <p className="text-slate-600">Our Smart Correction engine highlights errors in real-time without interrupting your flow.</p>
          </div>
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600 mb-6">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-4">Adaptive Lessons</h3>
            <p className="text-slate-600">Algorithmically generated modules that target your specific weaknesses and interests.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
