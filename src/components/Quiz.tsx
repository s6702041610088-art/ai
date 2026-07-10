import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Timer, AlertCircle, ArrowRight, CheckCircle, HelpCircle, GraduationCap } from "lucide-react";
import { QuizQuestion } from "../types";
import { quizQuestions } from "../data/quizData";
import Swal from "sweetalert2";

interface QuizProps {
  isPostTest: boolean;
  onComplete: (score: number) => void;
  studentName: string;
}

interface PreparedQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
}

export default function Quiz({ isPostTest, onComplete, studentName }: QuizProps) {
  const [questions, setQuestions] = useState<PreparedQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(20);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize and shuffle if post test
  useEffect(() => {
    const prepared: PreparedQuestion[] = quizQuestions.map((q) => {
      if (isPostTest) {
        // Pair options with their original index
        const mappedOptions = q.options.map((opt, idx) => ({ text: opt, isCorrect: idx === q.answer }));
        // Shuffle options
        const shuffled = [...mappedOptions].sort(() => Math.random() - 0.5);
        // Find new index of the correct option
        const correctIndex = shuffled.findIndex((o) => o.isCorrect);
        return {
          id: q.id,
          question: q.question,
          options: shuffled.map((o) => o.text),
          correctIndex
        };
      } else {
        return {
          id: q.id,
          question: q.question,
          options: q.options,
          correctIndex: q.answer
        };
      }
    });

    setQuestions(prepared);
    setCurrentIndex(0);
    setSelectedOption(null);
    setTimeLeft(20);
    setUserAnswers([]);
    setScore(0);
    setQuizFinished(false);
  }, [isPostTest]);

  // Timer interval
  useEffect(() => {
    if (quizFinished || questions.length === 0) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimeOut();
          return 20;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentIndex, questions, quizFinished]);

  const handleTimeOut = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    // Play error sound
    playAudioBuzzer();

    Swal.fire({
      title: "หมดเวลา!",
      text: "เวลาสำหรับข้อนี้หมดแล้ว ระบบจะข้ามไปข้อถัดไปโดยอัตโนมัติ",
      icon: "warning",
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: "top-end"
    });

    submitAnswer(-1); // -1 indicates timeout/no answer
  };

  const playAudioBuzzer = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(180, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {}
  };

  const playAudioClick = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(350, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch (e) {}
  };

  const submitAnswer = (selectedIdx: number) => {
    if (timerRef.current) clearInterval(timerRef.current);

    const currentQ = questions[currentIndex];
    const isCorrect = selectedIdx === currentQ.correctIndex;
    const finalScore = isCorrect ? score + 1 : score;

    if (isCorrect) {
      setScore(finalScore);
    }

    const newAnswers = [...userAnswers, selectedIdx];
    setUserAnswers(newAnswers);

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setTimeLeft(20);
    } else {
      setQuizFinished(true);
      onComplete(finalScore);
    }
  };

  const handleNext = () => {
    if (selectedOption === null) {
      Swal.fire({
        title: "คำแนะนำ",
        text: "กรุณาเลือกคำตอบอย่างน้อย 1 ตัวเลือก",
        icon: "info",
        confirmButtonText: "รับทราบ",
        confirmButtonColor: "#4F46E5"
      });
      return;
    }
    playAudioClick();
    submitAnswer(selectedOption);
  };

  if (questions.length === 0) return null;

  const currentQuestion = questions[currentIndex];
  const progressPercent = ((currentIndex + 1) / questions.length) * 100;
  const timerColor = timeLeft > 10 ? "text-blue-700 bg-blue-50" : timeLeft > 5 ? "text-amber-600 bg-amber-50 animate-pulse" : "text-rose-600 bg-rose-50 animate-ping";
  const timerBarColor = timeLeft > 10 ? "bg-blue-500" : timeLeft > 5 ? "bg-amber-500" : "bg-rose-500";

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-4 relative z-10">
      
      {/* Quiz Progress & Timer Header */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <div>
          <span className="px-3 py-1 bg-white/80 backdrop-blur rounded-full text-xs font-bold text-blue-800 border border-blue-100 shadow-sm">
            {isPostTest ? "📝 แบบทดสอบหลังเรียน (Post-test)" : "📝 แบบทดสอบก่อนเรียน (Pre-test)"}
          </span>
          <h2 className="text-xl font-bold text-blue-900 mt-2">
            คำถามข้อที่ {currentIndex + 1} จาก {questions.length}
          </h2>
        </div>

        {/* 20 seconds Timer */}
        <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl border border-blue-200/50 shadow-sm font-bold ${timerColor} transition-all duration-300 min-w-[100px] justify-center`}>
          <Timer className="w-5 h-5" />
          <span className="font-mono text-lg">{timeLeft} วินาที</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2.5 bg-blue-100/50 rounded-full overflow-hidden mb-6 shadow-inner">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-300 rounded-full"
          style={{ width: `${progressPercent}%` }}
        ></div>
      </div>

      {/* Timer remaining progress indicator line */}
      <div className="w-full h-1 bg-blue-50 mb-6 rounded-full overflow-hidden">
        <motion.div
          className={`h-full ${timerBarColor}`}
          initial={{ width: "100%" }}
          animate={{ width: `${(timeLeft / 20) * 100}%` }}
          transition={{ duration: 1, ease: "linear" }}
        ></motion.div>
      </div>

      {/* Main Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="bg-white/80 backdrop-blur-xl rounded-[32px] p-6 md:p-8 shadow-xl border border-white/40 mb-6 relative overflow-hidden"
        >
          {/* Decorative corner glow */}
          <div className="absolute -top-16 -right-16 w-32 h-32 bg-blue-400/10 rounded-full blur-2xl pointer-events-none"></div>

          {/* Question Title */}
          <div className="flex gap-3 items-start mb-6">
            <div className="p-2.5 bg-blue-500/10 rounded-2xl text-blue-600 mt-1 shrink-0">
              <HelpCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg md:text-xl font-bold text-blue-900 leading-relaxed pt-1">
              {currentQuestion.question}
            </h3>
          </div>

          {/* Options Grid */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const optionLetters = ["ก.", "ข.", "ค.", "ง."];
              
              return (
                <button
                  key={idx}
                  onClick={() => {
                    playAudioClick();
                    setSelectedOption(idx);
                  }}
                  className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 flex items-start gap-3 shadow-sm font-medium leading-relaxed group cursor-pointer
                    ${isSelected 
                      ? "bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-300" 
                      : "bg-white/80 hover:bg-white border-blue-100/70 text-blue-950 hover:border-blue-300 hover:shadow-md"}`}
                >
                  <span className={`px-2.5 py-1 text-xs font-bold rounded-lg shrink-0 transition-colors duration-200
                    ${isSelected 
                      ? "bg-white/20 text-white" 
                      : "bg-blue-50 text-blue-700 group-hover:bg-blue-100 group-hover:text-blue-800"}`}>
                    {optionLetters[idx]}
                  </span>
                  <span className="pt-0.5">{option}</span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-blue-900/60 text-xs font-semibold">
          <AlertCircle className="w-4 h-4 text-blue-500 shrink-0" />
          เมื่อตอบเสร็จแล้วระบบจะล็อกคำตอบนั้นและสรุปแต้ม
        </div>

        <button
          onClick={handleNext}
          className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 flex items-center gap-2 transform hover:scale-[1.03] active:scale-[0.97] cursor-pointer text-sm"
        >
          {currentIndex + 1 === questions.length ? "ส่งคำตอบแบบทดสอบ" : "ส่งข้อนี้และไปต่อ"}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
