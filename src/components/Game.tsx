import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, RefreshCw, Trophy, Zap, AlertTriangle, Star } from "lucide-react";
import Swal from "sweetalert2";

interface MatchItem {
  id: string;
  text: string;
  pairId: string;
}

export default function Game() {
  const [leftItems, setLeftItems] = useState<MatchItem[]>([]);
  const [rightItems, setRightItems] = useState<MatchItem[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [gameCompleted, setGameCompleted] = useState(false);

  // Core pairs
  const initialPairs = [
    { id: "1", left: "Redis", right: "ฐานข้อมูลคีย์-แวลู (Key-Value) ความเร็วสูงสุดเก็บข้อมูลใน RAM" },
    { id: "2", left: "MongoDB", right: "ฐานข้อมูลเอกสาร (Document) เก็บข้อมูลในรูปแบบ JSON/BSON" },
    { id: "3", left: "Apache Cassandra", right: "ฐานข้อมูลแบบสดมภ์ (Column-Family) เน้นขยายระบบสเกลยักษ์" },
    { id: "4", left: "Neo4j", right: "ฐานข้อมูลกราฟ (Graph) เชื่อมโยงด้วยโหนดและความสัมพันธ์" },
    { id: "5", left: "Schema-less", right: "คุณสมบัติเด่นของ NoSQL ที่ไม่มีโครงสร้างตารางบังคับตายตัว" },
    { id: "6", left: "Horizontal Scaling", right: "การขยายระบบแนวนอนด้วยการเชื่อมต่อเซิร์ฟเวอร์ย่อยหลายเครื่อง" }
  ];

  const initGame = () => {
    // Shuffle lists independently
    const lefts = initialPairs.map(p => ({ id: p.id, text: p.left, pairId: p.id }));
    const rights = initialPairs.map(p => ({ id: p.id + "-r", text: p.right, pairId: p.id }));

    setLeftItems(lefts.sort(() => Math.random() - 0.5));
    setRightItems(rights.sort(() => Math.random() - 0.5));
    setSelectedLeft(null);
    setSelectedRight(null);
    setMatchedIds([]);
    setScore(0);
    setAttempts(0);
    setGameCompleted(false);
  };

  useEffect(() => {
    initGame();
  }, []);

  // Check matching logic
  useEffect(() => {
    if (selectedLeft && selectedRight) {
      const leftItem = leftItems.find(item => item.id === selectedLeft);
      const rightItem = rightItems.find(item => item.id === selectedRight);

      if (leftItem && rightItem) {
        setAttempts(prev => prev + 1);
        
        if (leftItem.pairId === rightItem.pairId) {
          // Correct Match
          setMatchedIds(prev => [...prev, leftItem.pairId]);
          setScore(prev => prev + 10);
          setSelectedLeft(null);
          setSelectedRight(null);

          // Audio effect
          playSynthSound(true);

          if (matchedIds.length + 1 === initialPairs.length) {
            setGameCompleted(true);
            Swal.fire({
              title: "ยินดีด้วยครับ! 🎉",
              html: `<p class="text-lg">คุณจับคู่ประเภทฐานข้อมูล NoSQL ครบถ้วนแล้ว!</p>
                     <p class="font-bold text-emerald-600 text-xl mt-2">คะแนนที่ได้: ${score + 10} แต้ม (ลองผิดลองถูก ${attempts + 1} ครั้ง)</p>`,
              icon: "success",
              confirmButtonText: "ยอดเยี่ยมมาก",
              confirmButtonColor: "#10B981"
            });
          }
        } else {
          // Wrong Match - play error buzz
          playSynthSound(false);
          
          // Flash error then clear selection
          const timer = setTimeout(() => {
            setSelectedLeft(null);
            setSelectedRight(null);
          }, 800);
          return () => clearTimeout(timer);
        }
      }
    }
  }, [selectedLeft, selectedRight]);

  const playSynthSound = (isSuccess: boolean) => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (isSuccess) {
        // High cheery tone
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else {
        // Low buzzer tone
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      }
    } catch (e) {
      // Audio context block by browser
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-[32px] p-6 md:p-8 shadow-xl max-w-4xl mx-auto border border-white/40 relative overflow-hidden">
      {/* Background soft color blob */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-300/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-300/20 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-blue-100 pb-5 mb-6 relative z-10">
        <div>
          <h2 className="text-2xl font-bold text-blue-900 flex items-center gap-2">
            🎮 เกมทดสอบความจำ: คู่หู NoSQL
          </h2>
          <p className="text-blue-700/80 mt-1 text-sm">
            คลิกเลือกกล่องคำศัพท์ฝั่งซ้าย และเลือกกล่องคำอธิบายฝั่งขวาที่ตรงกัน เพื่อสะสมแต้ม!
          </p>
        </div>
        <button
          onClick={initGame}
          className="mt-3 md:mt-0 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl shadow-lg shadow-blue-500/20 font-bold text-sm flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" /> เริ่มเกมใหม่
        </button>
      </div>

      {/* Score and stats */}
      <div className="grid grid-cols-3 gap-4 mb-8 relative z-10">
        <div className="bg-amber-500/10 border border-amber-200/50 rounded-2xl p-3 text-center">
          <div className="text-xs text-amber-800 font-bold">คะแนนปัจจุบัน</div>
          <div className="text-xl font-bold text-amber-600 flex items-center justify-center gap-1 mt-0.5">
            <Zap className="w-5 h-5 fill-amber-500 text-amber-500 animate-pulse" />
            {score} แต้ม
          </div>
        </div>

        <div className="bg-blue-500/10 border border-blue-200/50 rounded-2xl p-3 text-center">
          <div className="text-xs text-blue-800 font-bold">ความพยายาม</div>
          <div className="text-xl font-bold text-blue-600 mt-0.5">{attempts} ครั้ง</div>
        </div>

        <div className="bg-emerald-500/10 border border-emerald-200/50 rounded-2xl p-3 text-center">
          <div className="text-xs text-emerald-800 font-bold">ความก้าวหน้า</div>
          <div className="text-xl font-bold text-emerald-600 mt-0.5">
            {matchedIds.length} / {initialPairs.length} คู่
          </div>
        </div>
      </div>

      {/* Main Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
        {/* Left column (Items) */}
        <div className="space-y-3">
          <h3 className="font-bold text-blue-900 px-1 flex items-center gap-1.5 text-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block"></span>
            ฝั่งคำศัพท์ NoSQL / คีย์เวิร์ด
          </h3>
          <div className="space-y-3">
            {leftItems.map(item => {
              const isMatched = matchedIds.includes(item.pairId);
              const isSelected = selectedLeft === item.id;
              
              return (
                <motion.button
                  key={item.id}
                  disabled={isMatched}
                  whileHover={!isMatched ? { scale: 1.02, y: -2 } : {}}
                  whileTap={!isMatched ? { scale: 0.98 } : {}}
                  onClick={() => setSelectedLeft(item.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 shadow-sm font-semibold flex items-center justify-between min-h-[64px] cursor-pointer
                    ${isMatched 
                      ? "bg-emerald-50 border-emerald-200 text-emerald-700 opacity-60 cursor-default" 
                      : isSelected 
                        ? "bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-300" 
                        : "bg-white/80 hover:bg-white border-blue-100/70 text-blue-950"}`}
                >
                  <span className="text-base">{item.text}</span>
                  {isMatched && <Check className="w-5 h-5 text-emerald-600 bg-emerald-100 rounded-full p-0.5 shrink-0" />}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Right column (Definitions) */}
        <div className="space-y-3">
          <h3 className="font-bold text-blue-900 px-1 flex items-center gap-1.5 text-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 inline-block"></span>
            ฝั่งคำอธิบาย / โครงสร้างรูปแบบข้อมูล
          </h3>
          <div className="space-y-3">
            {rightItems.map(item => {
              const isMatched = matchedIds.includes(item.pairId);
              const isSelected = selectedRight === item.id;
              
              return (
                <motion.button
                  key={item.id}
                  disabled={isMatched}
                  whileHover={!isMatched ? { scale: 1.02, y: -2 } : {}}
                  whileTap={!isMatched ? { scale: 0.98 } : {}}
                  onClick={() => setSelectedRight(item.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 shadow-sm text-sm flex items-center justify-between min-h-[64px] cursor-pointer
                    ${isMatched 
                      ? "bg-emerald-50 border-emerald-200 text-emerald-700 opacity-60 cursor-default" 
                      : isSelected 
                        ? "bg-cyan-600 text-white border-cyan-600 shadow-md ring-2 ring-cyan-300" 
                        : "bg-white/80 hover:bg-white border-blue-100/70 text-blue-950"}`}
                >
                  <span className="leading-relaxed font-semibold">{item.text}</span>
                  {isMatched && <Check className="w-5 h-5 text-emerald-600 bg-emerald-100 rounded-full p-0.5 shrink-0" />}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Completion Banner */}
      <AnimatePresence>
        {gameCompleted && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="mt-8 bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-3xl p-6 text-center shadow-lg relative z-10 overflow-hidden shine-effect animate-pulse"
          >
            <Trophy className="w-12 h-12 text-yellow-300 mx-auto mb-2" />
            <h4 className="text-xl font-bold">สุดยอดไปเลย! จับคู่ฐานข้อมูลครบ 100%</h4>
            <p className="text-white/90 text-sm mt-1 max-w-lg mx-auto">
              คุณมีความเข้าใจที่ชัดเจนเกี่ยวกับชนิดของเครื่องมือจัดเก็บข้อมูล NoSQL แล้ว! แนะนำให้เตรียมตัวไปทำแบบทดสอบหลังเรียนกันต่อได้เลย!
            </p>
            <button
              onClick={initGame}
              className="mt-4 px-5 py-2.5 bg-white text-blue-800 font-bold text-sm rounded-xl hover:bg-blue-50 shadow transition-all duration-300 cursor-pointer"
            >
              เล่นอีกรอบเพื่อทำสถิติที่ดีขึ้น
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
