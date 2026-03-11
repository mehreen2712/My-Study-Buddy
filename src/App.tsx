import React, { useState, useRef, useEffect } from 'react';
import { 
  BookOpen, 
  MessageSquare, 
  BrainCircuit, 
  FileText, 
  Send, 
  User, 
  Bot, 
  Loader2, 
  Plus, 
  Trash2,
  ChevronRight,
  Sparkles,
  HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { chatWithStudyBuddy, generateQuiz, ChatMessage } from './services/geminiService';
import { cn } from './lib/utils';

type Mode = 'chat' | 'quiz' | 'summary' | 'notes';

interface QuizData {
  quizTitle: string;
  questions: {
    question: string;
    options: string[];
    correctAnswerIndex: number;
    explanation: string;
  }[];
}

export default function App() {
  const [mode, setMode] = useState<Mode>('chat');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    
    const newMessages: ChatMessage[] = [
      ...messages,
      { role: 'user', parts: [{ text: userMessage }] }
    ];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await chatWithStudyBuddy(messages, userMessage);
      setMessages([
        ...newMessages,
        { role: 'model', parts: [{ text: response.text || 'Sorry, I couldn\'t generate a response.' }] }
      ]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages([
        ...newMessages,
        { role: 'model', parts: [{ text: 'Error: Failed to connect to Study Buddy. Please check your API key.' }] }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateQuiz = async () => {
    if (!input.trim() || isLoading) return;
    
    const topic = input.trim();
    setIsLoading(true);
    setQuiz(null);
    setShowResults(false);
    setQuizAnswers([]);

    try {
      const data = await generateQuiz(topic);
      setQuiz(data);
      setMode('quiz');
      setInput('');
    } catch (error) {
      console.error('Quiz error:', error);
      alert('Failed to generate quiz. Try a different topic.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleModeChange = (newMode: Mode) => {
    setMode(newMode);
    if (newMode === 'chat' && messages.length === 0) {
      // Initial greeting
      setMessages([{ 
        role: 'model', 
        parts: [{ text: "Hi! I'm your Study Buddy. What are we learning today? I can explain topics, summarize notes, or even quiz you!" }] 
      }]);
    }
  };

  const resetChat = () => {
    setMessages([]);
    setQuiz(null);
    setMode('chat');
  };

  return (
    <div className="flex h-screen bg-[#F8F9FA] text-slate-900 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col hidden md:flex">
        <div className="p-6 flex items-center gap-3 border-bottom border-slate-100">
          <div className="bg-indigo-600 p-2 rounded-xl">
            <BrainCircuit className="text-white w-6 h-6" />
          </div>
          <h1 className="font-bold text-xl tracking-tight">StudyBuddy</h1>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <SidebarItem 
            icon={<MessageSquare size={20} />} 
            label="Chat & Help" 
            active={mode === 'chat'} 
            onClick={() => handleModeChange('chat')} 
          />
          <SidebarItem 
            icon={<BookOpen size={20} />} 
            label="Practice Quiz" 
            active={mode === 'quiz'} 
            onClick={() => handleModeChange('quiz')} 
          />
          <SidebarItem 
            icon={<FileText size={20} />} 
            label="Summarizer" 
            active={mode === 'summary'} 
            onClick={() => handleModeChange('summary')} 
          />
          <SidebarItem 
            icon={<Sparkles size={20} />} 
            label="Study Notes" 
            active={mode === 'notes'} 
            onClick={() => handleModeChange('notes')} 
          />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={resetChat}
            className="w-full flex items-center justify-center gap-2 py-2 text-sm font-medium text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
          >
            <Plus size={18} />
            New Session
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative">
        {/* Header */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">
              {mode === 'chat' ? 'Conversational Learning' : 
               mode === 'quiz' ? 'Knowledge Check' : 
               mode === 'summary' ? 'Note Compression' : 'Resource Library'}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full bg-indigo-100 border-2 border-white flex items-center justify-center">
                <User size={14} className="text-indigo-600" />
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 scroll-smooth" ref={scrollRef}>
          <div className="max-w-3xl mx-auto w-full">
            <AnimatePresence mode="wait">
              {mode === 'chat' && (
                <motion.div 
                  key="chat"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6 pb-24"
                >
                  {messages.length === 0 && (
                    <div className="text-center py-12 space-y-4">
                      <div className="bg-indigo-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <Sparkles className="text-indigo-600 w-8 h-8" />
                      </div>
                      <h2 className="text-2xl font-bold text-slate-800">What are we studying today?</h2>
                      <p className="text-slate-500 max-w-md mx-auto">
                        Ask me to explain Quantum Physics, summarize your biology notes, or solve a calculus problem.
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8 max-w-xl mx-auto">
                        <SuggestionCard 
                          title="Explain simply" 
                          desc="Explain photosynthesis like I'm five." 
                          onClick={() => setInput("Explain photosynthesis like I'm five.")}
                        />
                        <SuggestionCard 
                          title="Solve a problem" 
                          desc="Solve: 2x + 5 = 15. Show steps." 
                          onClick={() => setInput("Solve: 2x + 5 = 15. Show steps.")}
                        />
                        <SuggestionCard 
                          title="Summarize" 
                          desc="Summarize the French Revolution." 
                          onClick={() => setInput("Summarize the French Revolution in 5 bullet points.")}
                        />
                        <SuggestionCard 
                          title="Quiz me" 
                          desc="Generate a quiz on Periodic Table." 
                          onClick={() => setInput("Generate a quiz on the Periodic Table.")}
                        />
                      </div>
                    </div>
                  )}
                  {messages.map((msg, idx) => (
                    <div key={idx} className={cn(
                      "flex gap-4",
                      msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                    )}>
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                        msg.role === 'user' ? "bg-slate-200" : "bg-indigo-600"
                      )}>
                        {msg.role === 'user' ? <User size={20} className="text-slate-600" /> : <Bot size={20} className="text-white" />}
                      </div>
                      <div className={cn(
                        "max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed",
                        msg.role === 'user' ? "bg-indigo-600 text-white rounded-tr-none" : "bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm"
                      )}>
                        <div className="prose prose-sm max-w-none">
                          <ReactMarkdown>{msg.parts[0].text}</ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shrink-0">
                        <Loader2 size={20} className="text-white animate-spin" />
                      </div>
                      <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm">
                        <div className="flex gap-1">
                          <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" />
                          <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                          <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]" />
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {mode === 'quiz' && (
                <motion.div 
                  key="quiz"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="pb-24"
                >
                  {!quiz ? (
                    <div className="text-center py-12">
                      <div className="bg-amber-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <HelpCircle className="text-amber-600 w-8 h-8" />
                      </div>
                      <h2 className="text-2xl font-bold text-slate-800">Ready for a challenge?</h2>
                      <p className="text-slate-500 mb-8">Enter a topic below to generate a custom practice quiz.</p>
                      <div className="max-w-md mx-auto flex gap-2">
                        <input 
                          type="text" 
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          placeholder="e.g. Cell Biology, World War II..."
                          className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                        />
                        <button 
                          onClick={handleGenerateQuiz}
                          disabled={isLoading || !input.trim()}
                          className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                        >
                          {isLoading ? <Loader2 className="animate-spin" /> : 'Generate'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-8">
                      <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
                        <h2 className="text-2xl font-bold mb-2">{quiz.quizTitle}</h2>
                        <p className="text-slate-500 mb-8">Test your knowledge on this topic. Select the best answer for each question.</p>
                        
                        <div className="space-y-10">
                          {quiz.questions.map((q, qIdx) => (
                            <div key={qIdx} className="space-y-4">
                              <h3 className="font-semibold text-lg flex gap-3">
                                <span className="text-indigo-600">Q{qIdx + 1}.</span>
                                {q.question}
                              </h3>
                              <div className="grid grid-cols-1 gap-3">
                                {q.options.map((opt, oIdx) => (
                                  <button
                                    key={oIdx}
                                    disabled={showResults}
                                    onClick={() => {
                                      const newAnswers = [...quizAnswers];
                                      newAnswers[qIdx] = oIdx;
                                      setQuizAnswers(newAnswers);
                                    }}
                                    className={cn(
                                      "w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between group",
                                      quizAnswers[qIdx] === oIdx 
                                        ? "border-indigo-600 bg-indigo-50 text-indigo-700 font-medium" 
                                        : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50",
                                      showResults && oIdx === q.correctAnswerIndex && "border-emerald-500 bg-emerald-50 text-emerald-700",
                                      showResults && quizAnswers[qIdx] === oIdx && oIdx !== q.correctAnswerIndex && "border-rose-500 bg-rose-50 text-rose-700"
                                    )}
                                  >
                                    <span>{opt}</span>
                                    {showResults && oIdx === q.correctAnswerIndex && <Sparkles className="text-emerald-500" size={18} />}
                                  </button>
                                ))}
                              </div>
                              {showResults && (
                                <motion.div 
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  className="bg-slate-50 p-4 rounded-xl text-sm text-slate-600 border-l-4 border-indigo-400"
                                >
                                  <p className="font-medium text-slate-800 mb-1">Explanation:</p>
                                  {q.explanation}
                                </motion.div>
                              )}
                            </div>
                          ))}
                        </div>

                        {!showResults ? (
                          <button
                            onClick={() => setShowResults(true)}
                            disabled={quizAnswers.length < quiz.questions.length || quizAnswers.includes(undefined as any)}
                            className="mt-12 w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-lg shadow-indigo-200"
                          >
                            Submit Answers
                          </button>
                        ) : (
                          <div className="mt-12 flex gap-4">
                            <button
                              onClick={() => {
                                setQuiz(null);
                                setShowResults(false);
                                setQuizAnswers([]);
                              }}
                              className="flex-1 bg-slate-100 text-slate-700 py-4 rounded-xl font-bold hover:bg-slate-200 transition-all"
                            >
                              New Quiz
                            </button>
                            <button
                              onClick={() => setMode('chat')}
                              className="flex-1 bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition-all"
                            >
                              Ask Questions
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {(mode === 'summary' || mode === 'notes') && (
                <motion.div 
                  key="other"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-20"
                >
                  <div className="bg-indigo-50 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <Sparkles className="text-indigo-600 w-10 h-10" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-800">Integrated with Chat</h2>
                  <p className="text-slate-500 max-w-md mx-auto mb-8">
                    I've integrated summarization and note-taking directly into the chat for a smoother experience. Just paste your text in the chat and ask me to summarize it!
                  </p>
                  <button 
                    onClick={() => setMode('chat')}
                    className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-medium hover:bg-indigo-700 transition-all"
                  >
                    Go to Chat
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Input Bar */}
        {mode === 'chat' && (
          <div className="p-6 bg-gradient-to-t from-white via-white to-transparent absolute bottom-0 left-0 right-0">
            <div className="max-w-3xl mx-auto relative group">
              <div className="absolute inset-0 bg-indigo-500/5 blur-xl rounded-2xl group-focus-within:bg-indigo-500/10 transition-all" />
              <div className="relative flex items-end gap-2 bg-white border border-slate-200 rounded-2xl p-2 shadow-sm focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/5 transition-all">
                <textarea 
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Ask anything..."
                  className="flex-1 bg-transparent border-none focus:ring-0 py-3 px-4 text-sm resize-none max-h-32 min-h-[44px]"
                />
                <button 
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className="bg-indigo-600 text-white p-3 rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-all shrink-0"
                >
                  {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                </button>
              </div>
            </div>
            <p className="text-center text-[10px] text-slate-400 mt-3 uppercase tracking-widest font-semibold">
              Study Buddy AI • Powered by Gemini
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
        active 
          ? "bg-indigo-50 text-indigo-700 shadow-sm" 
          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
      )}
    >
      <span className={cn(active ? "text-indigo-600" : "text-slate-400")}>{icon}</span>
      {label}
      {active && <ChevronRight size={14} className="ml-auto opacity-50" />}
    </button>
  );
}

function SuggestionCard({ title, desc, onClick }: { title: string, desc: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="text-left p-4 bg-white border border-slate-200 rounded-2xl hover:border-indigo-300 hover:shadow-md transition-all group"
    >
      <h3 className="font-bold text-sm text-slate-800 mb-1 group-hover:text-indigo-600 transition-colors">{title}</h3>
      <p className="text-xs text-slate-500 line-clamp-1">{desc}</p>
    </button>
  );
}

