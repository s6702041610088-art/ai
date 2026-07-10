import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { User, BookOpen, Search, Trophy, Sparkles, BookMarked, Layers, ArrowRight, Loader } from "lucide-react";
import { LeaderboardEntry } from "../types";
import Swal from "sweetalert2";

interface LoginProps {
  onLogin: (name: string) => void;
  leaderboard: LeaderboardEntry[];
  loadingLeaderboard: boolean;
}

export default function Login({ onLogin, leaderboard, loadingLeaderboard }: LoginProps) {
  const [name, setName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredList, setFilteredList] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    // Sort leaderboard by post score descending, then by improvement descending
    const sorted = [...leaderboard].sort((a, b) => {
      if (b.postScore !== a.postScore) {
        return b.postScore - a.postScore;
      }
      return b.improvement - a.improvement;
    });

    if (!searchQuery.trim()) {
      setFilteredList(sorted);
    } else {
      const q = searchQuery.toLowerCase().trim();
      setFilteredList(
        sorted.filter(entry => entry.name.toLowerCase().includes(q))
      );
    }
  }, [leaderboard, searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      Swal.fire({
        title: "กรุณากรอกข้อมูล",
        text: "กรุณาใส่ ชื่อ-นามสกุล ของท่านเพื่อเข้าสู่ระบบบทเรียน",
        icon: "warning",
        confirmButtonText: "ตกลง",
        confirmButtonColor: "#3B82F6"
      });
      return;
    }
    onLogin(name.trim());
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 relative z-10 flex flex-col items-center">
      
      {/* Top Banner (Header) */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10 w-full"
      >
        <span className="px-4 py-1.5 bg-blue-500/15 border border-blue-200/50 text-blue-800 font-bold rounded-full text-xs tracking-wider uppercase inline-flex items-center gap-1.5 shadow-sm mb-4">
          <Sparkles className="w-3.5 h-3.5 text-blue-500 animate-spin" />
          ระบบห้องเรียนดิจิทัล ปวช.1
        </span>
        <h1 className="text-4xl md:text-5xl font-extrabold text-blue-900 tracking-tight leading-normal font-sans drop-shadow-sm">
          บทเรียนออนไลน์แบบสื่อประสม
        </h1>
        <p className="text-lg md:text-xl font-bold text-blue-700/90 mt-2 font-sans flex items-center justify-center gap-2">
          <BookMarked className="w-5 h-5 text-blue-600" />
          วิชา: ฐานข้อมูลที่ไม่ใช่เชิงสัมพันธ์ (NoSQL)
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-4">
          <span className="px-3.5 py-1 bg-white/80 backdrop-blur border border-white/40 text-blue-900 font-bold rounded-xl text-xs shadow-sm">
            ระดับชั้น: ปวช.1 (สาขาวิชาเทคโนโลยีสารสนเทศ)
          </span>
          <span className="px-3.5 py-1 bg-white/80 backdrop-blur border border-white/40 text-blue-900 font-bold rounded-xl text-xs shadow-sm">
            บทเรียน: ชนิดของเครื่องมือจัดเก็บข้อมูล
          </span>
        </div>
      </motion.div>

      {/* Main Glassmorphic Login Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="w-full max-w-lg bg-white/80 backdrop-blur-xl rounded-[32px] p-8 md:p-10 shadow-2xl border border-white/40 relative overflow-hidden shine-effect mb-12"
      >
        {/* Decorative corner glow */}
        <div className="absolute -top-16 -right-16 w-32 h-32 bg-blue-400/20 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-cyan-400/20 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-cyan-500 text-white rounded-2xl flex items-center justify-center shadow-lg transform rotate-3 hover:rotate-12 transition-transform duration-300">
            <BookOpen className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-blue-900 mt-4">ลงทะเบียนเข้าเรียน</h2>
          <p className="text-blue-700/70 text-sm mt-1">กรุณากรอกชื่อและนามสกุลจริง เพื่อเก็บสถิติคะแนนการเรียนและการพัฒนา</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-blue-900 mb-2">ชื่อ - นามสกุล นักเรียน</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-400">
                <User className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ตัวอย่าง: สมชาย ใจดีมาก"
                className="block w-full pl-11 pr-4 py-3.5 bg-white/75 hover:bg-white focus:bg-white border border-blue-100 rounded-2xl text-blue-950 font-medium placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-500 shadow-inner transition-all duration-300"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            เข้าสู่บทเรียนออนไลน์ <ArrowRight className="w-5 h-5" />
          </button>
        </form>
      </motion.div>

      {/* Leaderboard Section underneath */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="w-full bg-white/80 backdrop-blur-xl rounded-[32px] p-6 md:p-8 shadow-xl border border-white/40"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-blue-100 pb-5 mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-600">
              <Trophy className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-blue-900">ทำเนียบนักเรียนยอดเยี่ยม (Leaderboard)</h3>
              <p className="text-blue-700/70 text-xs">ตารางแสดงอันดับคะแนนทดสอบหลังเรียนและการพัฒนาสูงสุด</p>
            </div>
          </div>

          {/* Real-time search bar */}
          <div className="relative max-w-xs w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-blue-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหารายชื่อแบบเรียลไทม์..."
              className="w-full pl-9 pr-3 py-2 bg-blue-50/50 border border-blue-100 rounded-xl text-blue-900 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400/45 focus:border-blue-500 transition-all duration-300"
            />
          </div>
        </div>

        {loadingLeaderboard ? (
          <div className="py-12 flex flex-col items-center justify-center text-blue-800">
            <Loader className="w-10 h-10 animate-spin text-blue-600 mb-2" />
            <span className="text-sm font-semibold">กำลังเชื่อมต่อฐานข้อมูล Google Sheets...</span>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="py-12 text-center text-blue-800/60">
            <Layers className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm font-medium">ไม่พบข้อมูลรายชื่อนักเรียนที่สอดคล้องกับการค้นหา</p>
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr className="border-b border-blue-100 text-blue-800/70 text-xs font-bold">
                  <th className="py-3 px-4 text-center w-16">อันดับ</th>
                  <th className="py-3 px-4">ชื่อ - นามสกุล</th>
                  <th className="py-3 px-4 text-center">คะแนนก่อนเรียน</th>
                  <th className="py-3 px-4 text-center">คะแนนหลังเรียน</th>
                  <th className="py-3 px-4 text-center">พัฒนาการ</th>
                  <th className="py-3 px-4">ระดับผลประเมิน</th>
                  <th className="py-3 px-4 text-right">เวลาบันทึก</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50">
                {filteredList.map((entry, index) => {
                  // Style for top 3 ranks
                  let rankStyle = "bg-blue-50 text-blue-800 border-blue-100";
                  let rankText = `${index + 1}`;
                  if (index === 0) {
                    rankStyle = "bg-yellow-100 text-yellow-800 border-yellow-200 font-bold";
                    rankText = "🥇 1";
                  } else if (index === 1) {
                    rankStyle = "bg-slate-200 text-slate-800 border-slate-300 font-bold";
                    rankText = "🥈 2";
                  } else if (index === 2) {
                    rankStyle = "bg-amber-100 text-amber-800 border-amber-200 font-bold";
                    rankText = "🥉 3";
                  }

                  return (
                    <tr
                      key={entry.name + index}
                      className="hover:bg-blue-50/20 transition-colors duration-150 text-blue-900 text-sm"
                    >
                      <td className="py-3.5 px-4 text-center">
                        <span className={`px-2.5 py-1 rounded-lg text-xs border ${rankStyle}`}>
                          {rankText}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-blue-950">{entry.name}</td>
                      <td className="py-3.5 px-4 text-center font-mono text-blue-800/70 font-semibold">{entry.preScore} / 10</td>
                      <td className="py-3.5 px-4 text-center font-mono text-blue-600 font-bold text-base">{entry.postScore} / 10</td>
                      <td className="py-3.5 px-4 text-center font-bold">
                        <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md text-xs">
                          +{entry.improvement}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-xs">
                        <span className="px-2 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                          {entry.qualityClass}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right text-xs text-blue-800/40 font-mono">{entry.timestamp}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
}
