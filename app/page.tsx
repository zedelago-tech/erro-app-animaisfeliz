'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { generateQuestion, generateFeedback } from './actions';
import { ShieldCheck, Settings, Lock } from 'lucide-react';

type CharacterId = 'gi' | 'dudu' | 'tito' | 'zeca';
type Screen = 'splash' | 'home' | 'quiz' | 'parents' | 'reward';

interface Question {
  pergunta: string;
  opcoes: string[];
  resposta_correta: number;
  explicacao_pedagogica: string;
  nivel: number;
  materia: string;
  progresso_total: number;
}

const CHARACTERS = {
  gi: { 
    id: 'gi', nome: 'Gi', tipo: 'Gata', materia: 'Português', emoji: '🐱',
    theme: {
      card: 'border-pink-400', badgeBg: 'bg-pink-100', badgeText: 'text-pink-700', stars: 3,
      header: 'from-pink-400 to-pink-500', bg: 'bg-pink-50', bubbleHeader: 'text-pink-600',
      optBorder: 'border-pink-200', optLetterText: 'text-pink-600'
    }
  },
  dudu: { 
    id: 'dudu', nome: 'Dudu', tipo: 'Cachorro', materia: 'Matemática', emoji: '🐶',
    theme: {
      card: 'border-blue-400', badgeBg: 'bg-blue-100', badgeText: 'text-blue-700', stars: 2,
      header: 'from-blue-400 to-blue-500', bg: 'bg-blue-50', bubbleHeader: 'text-blue-600',
      optBorder: 'border-blue-200', optLetterText: 'text-blue-600'
    }
  },
  tito: { 
    id: 'tito', nome: 'Tito', tipo: 'Tigre', materia: 'Ciências', emoji: '🐯',
    theme: {
      card: 'border-orange-400', badgeBg: 'bg-orange-100', badgeText: 'text-orange-700', stars: 3,
      header: 'from-orange-400 to-orange-500', bg: 'bg-orange-50', bubbleHeader: 'text-orange-600',
      optBorder: 'border-orange-200', optLetterText: 'text-orange-600'
    }
  },
  zeca: { 
    id: 'zeca', nome: 'Zeca', tipo: 'Macaco', materia: 'C. Gerais', emoji: '🐒',
    theme: {
      card: 'border-green-400', badgeBg: 'bg-green-100', badgeText: 'text-green-700', stars: 1,
      header: 'from-green-400 to-green-500', bg: 'bg-green-50', bubbleHeader: 'text-green-600',
      optBorder: 'border-green-200', optLetterText: 'text-green-600'
    }
  }
};

const OPTIONS_LETTERS = ['A', 'B', 'C', 'D'];

export default function AnimaisAmigos() {
  const [screen, setScreen] = useState<Screen>('splash');
  const [characterId, setCharacterId] = useState<CharacterId | null>(null);
  
  const [level, setLevel] = useState(1);
  const [questionsCompleted, setQuestionsCompleted] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  
  const [question, setQuestion] = useState<Question | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const loadQuestion = async (charId: CharacterId) => {
    setLoading(true);
    setFeedback(null);
    setSelectedOption(null);
    try {
      const q = await generateQuestion(charId, level, questionsCompleted, history.slice(-10));
      setQuestion(q);
      setHistory(prev => [...prev, q.pergunta]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const selectCharacter = (id: CharacterId) => {
    setCharacterId(id);
    setScreen('quiz');
    loadQuestion(id);
  };

  const handleAnswer = async (index: number) => {
    if (feedback !== null) return; // Prevent double click
    setSelectedOption(index);
    const fb = await generateFeedback(characterId!);
    setFeedback(fb);
    const newCount = questionsCompleted + 1;
    setQuestionsCompleted(newCount);
    
    // Auto advance level every 10 questions and show reward
    if (newCount % 10 === 0) {
      if (level < 3) setLevel(prev => prev + 1);
      setTimeout(() => setScreen('reward'), 2500);
    } else {
      setTimeout(() => loadQuestion(characterId!), 3500);
    }
  };

  const skipReward = () => {
    setScreen('home');
  };

  const watchSurprise = () => {
    alert('Aqui seria exibido o anúncio estratégico (apenas para adultos/vídeo de transição).');
    setScreen('home');
  };

  const renderStars = (count: number) => {
    return Array.from({ length: 3 }).map((_, i) => (
      <span key={i} className={i < count ? "text-yellow-400" : "text-slate-200"}>⭐</span>
    ));
  };

  const charTheme = characterId ? CHARACTERS[characterId].theme : null;

  return (
    <div className="min-h-screen bg-slate-900 font-sans text-slate-800 flex justify-center items-center p-0 md:p-4">
      {/* Mobile container simulation for desktop, full screen on mobile */}
      <div className="w-full h-[100dvh] md:h-[850px] md:max-h-[90vh] md:w-[400px] md:rounded-[2.5rem] bg-white overflow-hidden relative shadow-2xl md:border-[8px] md:border-slate-800 flex flex-col">
          <AnimatePresence mode="wait">
            
            {/* SPLASH SCREEN */}
            {screen === 'splash' && (
              <motion.div 
                key="splash"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex-1 bg-gradient-to-br from-violet-600 via-indigo-600 to-cyan-500 relative flex flex-col items-center justify-center p-8 overflow-hidden"
              >
                <div className="absolute top-[-40px] right-[-40px] w-48 h-48 rounded-full bg-white/5" />
                <div className="absolute bottom-16 left-[-30px] w-32 h-32 rounded-full bg-white/10" />
                
                <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="text-6xl mb-2">🐾</motion.div>
                <h1 className="text-3xl font-bold text-white text-center leading-tight mb-1">Animais Amigos</h1>
                <p className="text-white/80 text-sm text-center mb-10">Aprender é uma aventura!</p>
                
                <div className="flex gap-4 mb-10">
                  {Object.values(CHARACTERS).map(c => (
                    <div key={c.id} className="w-14 h-14 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center text-3xl">
                      {c.emoji}
                    </div>
                  ))}
                </div>
                
                <button 
                   onClick={() => setScreen('home')}
                   className="bg-yellow-400 text-yellow-900 rounded-full py-3.5 px-10 text-lg font-bold shadow-[0_4px_12px_rgba(251,191,36,0.35)] active:scale-95 transition-transform"
                >
                  Vamos jogar!
                </button>
                <div className="flex gap-1 mt-6 text-xl">⭐⭐⭐</div>
              </motion.div>
            )}

            {/* HOME SCREEN */}
            {screen === 'home' && (
              <motion.div 
                key="home"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 bg-violet-50 overflow-y-auto pb-6"
              >
                <div className="bg-gradient-to-br from-violet-600 to-indigo-600 pt-10 pb-6 px-6 rounded-b-[2rem] relative">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <p className="text-white/80 text-sm">Olá, pequeno explorador!</p>
                      <h2 className="text-white text-xl font-bold">Qual amigo hoje?</h2>
                    </div>
                    <button onClick={() => setScreen('parents')} className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors">
                      <Settings size={20} />
                    </button>
                  </div>
                  <div className="bg-white/20 rounded-full h-2 w-full overflow-hidden mb-1">
                    <motion.div 
                      initial={{ width: 0 }} 
                      animate={{ width: `${Math.min(100, (questionsCompleted / 10) * 100)}%` }} 
                      className="bg-yellow-400 h-full rounded-full" 
                    />
                  </div>
                  <p className="text-white/75 text-xs">{questionsCompleted} desafios completados</p>
                </div>

                <div className="px-5 mt-6">
                  <h3 className="text-indigo-900 font-bold text-base mb-3">Escolha seu amigo</h3>
                  <div className="grid grid-cols-2 gap-3.5">
                    {Object.values(CHARACTERS).map(char => (
                      <button
                        key={char.id}
                        onClick={() => selectCharacter(char.id as CharacterId)}
                        className={`bg-white rounded-2xl p-4 flex flex-col items-center border-[2.5px] ${char.theme.card} relative active:scale-95 transition-transform`}
                      >
                        <span className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${char.theme.badgeBg} ${char.theme.badgeText}`}>
                          {char.materia}
                        </span>
                        <div className="text-4xl mt-3 mb-1.5">{char.emoji}</div>
                        <span className="font-bold text-slate-800 text-[15px]">{char.nome}</span>
                        <span className="text-slate-500 text-[11px] font-medium leading-none mb-1">{char.materia}</span>
                        <div className="flex gap-[2px] text-[10px] mt-1">{renderStars(char.theme.stars)}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* QUIZ (GAME) SCREEN */}
            {screen === 'quiz' && characterId && charTheme && (
              <motion.div 
                key="quiz"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className={`flex-1 flex flex-col ${charTheme.bg} overflow-hidden`}
              >
                <div className={`bg-gradient-to-br ${charTheme.header} pt-8 pb-5 px-5 rounded-b-[1.5rem]`}>
                  <div className="flex justify-between items-center mb-3">
                     <button onClick={() => setScreen('home')} className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white font-bold active:scale-90">←</button>
                     <span className="font-bold text-white text-[15px]">{CHARACTERS[characterId].nome} — {CHARACTERS[characterId].materia}</span>
                     <span className="text-white/80 text-sm font-medium">{questionsCompleted % 10}/10</span>
                  </div>
                  <div className="bg-white/25 rounded-full h-1.5 w-full overflow-hidden">
                    <motion.div 
                      className="bg-white h-full rounded-full" 
                      animate={{ width: `${((questionsCompleted % 10) / 10) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto pb-6">
                  {loading ? (
                    <div className="flex flex-col items-center justify-center h-full animate-pulse px-6 py-12 text-center">
                      <div className="text-5xl mb-4">{CHARACTERS[characterId].emoji}</div>
                      <p className={`font-bold ${charTheme.bubbleHeader}`}>Preparando desafio...</p>
                    </div>
                  ) : question && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col h-full">
                      
                      <div className="mx-4 mt-5 bg-white rounded-2xl p-4 flex items-center gap-3 shadow-sm border border-slate-100">
                        <div className="text-4xl shrink-0">{CHARACTERS[characterId].emoji}</div>
                        <div className={`flex-1 ${charTheme.bg} rounded-tr-2xl rounded-br-2xl rounded-bl-2xl rounded-tl-sm py-2.5 px-3.5`}>
                           <div className={`text-[11px] font-bold ${charTheme.bubbleHeader} mb-0.5`}>{CHARACTERS[characterId].nome} pergunta:</div>
                           <div className="text-slate-800 text-[14px] font-medium leading-snug">{question.pergunta}</div>
                        </div>
                      </div>

                      <div className="p-4 flex flex-col gap-3 mt-2">
                        {question.opcoes.map((op, idx) => {
                          const isSelected = selectedOption === idx;
                          const isCorrect = idx === question.resposta_correta;
                          const showCorrect = feedback !== null && isCorrect;
                          const showWrong = feedback !== null && isSelected && !isCorrect;

                          let btnClasses = `bg-white border-2 ${charTheme.optBorder} text-slate-800`;
                          let letterClasses = `${charTheme.bg} ${charTheme.optLetterText}`;

                          if (showCorrect) {
                            btnClasses = 'bg-green-50 border-green-400 text-green-900';
                            letterClasses = 'bg-green-100 text-green-700';
                          } else if (showWrong) {
                            btnClasses = 'bg-red-50 border-red-400 text-red-900';
                            letterClasses = 'bg-red-100 text-red-700';
                          } else if (isSelected) {
                             // Just pressed state before feedback shows up
                             btnClasses = `bg-slate-50 border-slate-300`;
                          }

                          return (
                            <button
                              key={idx}
                              onClick={() => handleAnswer(idx)}
                              disabled={feedback !== null}
                              className={`rounded-2xl p-3 flex items-center gap-3 active:scale-[0.98] transition-all text-left shadow-sm ${btnClasses}`}
                            >
                              <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-[13px] font-bold ${letterClasses}`}>
                                {OPTIONS_LETTERS[idx]}
                              </div>
                              <span className="font-medium text-[14px] leading-snug">{op}</span>
                            </button>
                          );
                        })}
                      </div>

                      <AnimatePresence>
                        {feedback && (
                          <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mx-4 mt-auto mb-2 bg-green-50 border-[2px] border-green-400 rounded-2xl p-3.5 flex items-center gap-3"
                          >
                            <div className="text-3xl">🌟</div>
                            <div className="text-green-800 font-bold text-[14px] leading-tight">
                              {feedback}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {/* PARENTS SCREEN */}
            {screen === 'parents' && (
              <motion.div 
                key="parents"
                initial={{ opacity: 0, y: '100%' }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: '100%' }}
                className="flex-1 bg-emerald-50 overflow-y-auto pb-8 z-20"
              >
                <div className="bg-gradient-to-br from-emerald-600 to-emerald-500 pt-10 pb-6 px-5 rounded-b-[1.5rem]">
                   <div className="flex justify-between items-center mb-1">
                      <div>
                        <button onClick={() => setScreen('home')} className="text-emerald-100 text-sm mb-2 hover:text-white font-medium block">← Voltar</button>
                        <h2 className="text-white text-xl font-bold">Painel dos Pais</h2>
                        <p className="text-emerald-100 text-sm">Acompanhe o progresso</p>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white">
                         <Lock size={20}/>
                      </div>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-4">
                  <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
                    <h3 className="text-[11px] text-slate-500 mb-1 font-medium">Desafios feitos</h3>
                    <div className="text-2xl font-bold text-emerald-800">{questionsCompleted}</div>
                    <div className="text-[10px] text-emerald-600 mt-1 font-medium">no total</div>
                  </div>
                  <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
                    <h3 className="text-[11px] text-slate-500 mb-1 font-medium">Dias seguidos</h3>
                    <div className="text-2xl font-bold text-emerald-800">1</div>
                    <div className="text-[10px] text-emerald-600 mt-1 font-medium">sequência atual</div>
                  </div>
                  <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
                    <h3 className="text-[11px] text-slate-500 mb-1 font-medium">Nível atual</h3>
                    <div className="text-2xl font-bold text-emerald-800">{level}</div>
                    <div className="text-[10px] text-emerald-600 mt-1 font-medium">ajustado por IA</div>
                  </div>
                  <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
                    <h3 className="text-[11px] text-slate-500 mb-1 font-medium">Privacidade</h3>
                    <div className="text-lg font-bold text-emerald-800">100%</div>
                    <div className="text-[10px] text-emerald-600 mt-1 font-medium">conforme COPPA</div>
                  </div>
                </div>

                <div className="px-5 mt-2">
                  <h3 className="text-emerald-800 font-bold text-[14px] mb-3">Progresso estimado</h3>
                  <div className="space-y-2.5">
                    <div className="bg-white rounded-xl p-3 flex items-center gap-3 border border-emerald-100 shadow-sm">
                      <div className="text-2xl">🐱</div>
                      <div className="flex-1">
                        <div className="text-[13px] font-bold text-slate-800">Gi — Português</div>
                        <div className="h-1.5 bg-emerald-100 rounded-full mt-1.5 overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: '40%' }}></div>
                        </div>
                      </div>
                      <div className="text-xs font-bold text-emerald-600">40%</div>
                    </div>
                    <div className="bg-white rounded-xl p-3 flex items-center gap-3 border border-emerald-100 shadow-sm">
                      <div className="text-2xl">🐶</div>
                      <div className="flex-1">
                        <div className="text-[13px] font-bold text-slate-800">Dudu — Matemática</div>
                        <div className="h-1.5 bg-emerald-100 rounded-full mt-1.5 overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: '70%' }}></div>
                        </div>
                      </div>
                      <div className="text-xs font-bold text-emerald-600">70%</div>
                    </div>
                  </div>
                </div>
                
                <div className="m-4 mt-6 bg-white border-2 border-dashed border-slate-300 rounded-xl p-4 flex items-center gap-3">
                   <div className="min-w-0 flex-1">
                     <span className="text-[10px] font-bold text-slate-400 tracking-wider">ESPAÇO DE ANÚNCIO</span>
                     <p className="text-xs text-slate-600 mt-0.5 leading-snug">Publicidade focada em pais e professores e cursos.</p>
                   </div>
                </div>

              </motion.div>
            )}

            {/* REWARD SCREEN */}
            {screen === 'reward' && characterId && (
              <motion.div 
                key="reward"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 bg-gradient-to-br from-yellow-100 via-yellow-100 to-yellow-200 flex flex-col items-center justify-center p-6 relative overflow-hidden"
              >
                <div className="absolute inset-0 pointer-events-none flex flex-wrap gap-4 p-8 opacity-60">
                   <span className="text-2xl pt-10">🎉</span><span className="text-xl">⭐</span><span className="text-3xl pl-10">🎊</span><span className="text-2xl pt-20">✨</span>
                   <span className="text-xl pt-32">🌟</span><span className="text-2xl pl-10">🎉</span><span className="text-3xl pt-10">⭐</span><span className="text-xl">🎊</span>
                </div>

                <motion.div 
                  initial={{ scale: 0.5, rotate: -10 }} 
                  animate={{ scale: 1, rotate: 0 }} 
                  transition={{ type: 'spring', bounce: 0.5 }}
                  className="text-7xl mb-4 z-10"
                >
                  🏆
                </motion.div>
                
                <h2 className="text-2xl font-bold text-amber-900 text-center mb-1 z-10">Uau! Você arrasou!</h2>
                <p className="text-amber-800 text-sm mb-6 z-10 text-center">10 desafios completados com {CHARACTERS[characterId].nome}!</p>
                
                <div className="bg-white rounded-[1.5rem] p-6 w-full text-center border-[2px] border-amber-300 shadow-xl mb-6 z-10">
                  <div className="text-6xl mb-3">{CHARACTERS[characterId].emoji}</div>
                  <p className="text-amber-900 font-medium text-[15px] leading-snug">
                     {CHARACTERS[characterId].nome} está muito orgulhoso(a) de você!<br/>Quer ver uma surpresa especial?
                  </p>
                  <div className="flex justify-center gap-2 mt-4">
                     <div className="w-10 h-10 rounded-full bg-amber-50 border-2 border-amber-400 flex items-center justify-center text-xl">⭐</div>
                     <div className="w-10 h-10 rounded-full bg-amber-50 border-2 border-amber-400 flex items-center justify-center text-xl">⭐</div>
                     <div className="w-10 h-10 rounded-full bg-amber-50 border-2 border-amber-400 flex items-center justify-center text-xl">⭐</div>
                  </div>
                </div>

                <div className="w-full flex flex-col gap-3 z-10 mx-auto max-w-[280px]">
                  <button 
                    onClick={watchSurprise}
                    className="bg-yellow-400 text-amber-900 font-bold py-3.5 rounded-full text-[15px] shadow-[0_4px_12px_rgba(251,191,36,0.35)] active:scale-95 transition-transform"
                  >
                    Ver surpresa! 🎬
                  </button>
                  <button 
                    onClick={skipReward}
                    className="bg-transparent border-2 border-amber-300 text-amber-800 font-bold py-3 rounded-full text-[14px] active:scale-95 transition-transform"
                  >
                    Continuar jogando
                  </button>
                </div>

              </motion.div>
            )}
            
          </AnimatePresence>
      </div>
    </div>
  );
}
