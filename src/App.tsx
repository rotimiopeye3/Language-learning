import { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, signIn } from './lib/firebase';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Chat } from './components/Chat';
import { Lessons } from './components/Lessons';
import { Vocabulary } from './components/Vocabulary';
import { Foundations } from './components/Foundations';
import { SpeakingPractice } from './components/SpeakingPractice';
import { Landing } from './components/Landing';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [targetLanguage, setTargetLanguage] = useState('Spanish');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium">Entering the Classroom...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Landing onSignIn={signIn} />;
  }

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      targetLanguage={targetLanguage} 
      setTargetLanguage={setTargetLanguage}
    >
      {activeTab === 'foundations' && <Foundations user={user} targetLanguage={targetLanguage} onComplete={() => setActiveTab('dashboard')} />}
      {activeTab === 'dashboard' && <Dashboard user={user} targetLanguage={targetLanguage} setActiveTab={setActiveTab} />}
      {activeTab === 'chat' && <Chat user={user} targetLanguage={targetLanguage} />}
      {activeTab === 'lessons' && <Lessons user={user} targetLanguage={targetLanguage} />}
      {activeTab === 'vocabulary' && <Vocabulary user={user} targetLanguage={targetLanguage} />}
      {activeTab === 'progress' && (
        <div className="bg-white p-8 rounded-3xl border border-slate-200">
          <h3 className="text-xl font-bold mb-4">Your Progress</h3>
          <p className="text-slate-500">Feature coming soon! Track your XP and mastery over time.</p>
        </div>
      )}
    </Layout>
  );
}
