/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Compass, Sparkles, BookOpen, Lock, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { LessonTab, LeaderboardEntry } from "./types";
import { lessonTabs } from "./data/lessonData";
import { fetchSheetsLeaderboard } from "./lib/sheets";
import Sidebar from "./components/Sidebar";
import Login from "./components/Login";
import Quiz from "./components/Quiz";
import ContentTabs from "./components/ContentTabs";
import Game from "./components/Game";
import ProgressReport from "./components/ProgressReport";
import Swal from "sweetalert2";

export default function App() {
  // Student Auth and Progress States
  const [studentName, setStudentName] = useState<string | null>(() => {
    return localStorage.getItem("nosql_active_student") || null;
  });

  const [currentSection, setCurrentSection] = useState<string>(() => {
    return localStorage.getItem("nosql_current_section") || "pre";
  });

  const [activeTabId, setActiveTabId] = useState<number>(() => {
    return Number(localStorage.getItem("nosql_active_tab") || "1");
  });

  const [completedPre, setCompletedPre] = useState<boolean>(() => {
    return localStorage.getItem("nosql_completed_pre") === "true";
  });

  const [completedPost, setCompletedPost] = useState<boolean>(() => {
    return localStorage.getItem("nosql_completed_post") === "true";
  });

  const [preScore, setPreScore] = useState<number>(() => {
    return Number(localStorage.getItem("nosql_pre_score") || "0");
  });

  const [postScore, setPostScore] = useState<number>(() => {
    return Number(localStorage.getItem("nosql_post_score") || "0");
  });

  // Global Leaderboard States
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState<boolean>(false);

  // Load Leaderboard on mount and whenever student joins
  const loadLeaderboardData = async () => {
    setLoadingLeaderboard(true);
    const data = await fetchSheetsLeaderboard();
    setLeaderboard(data);
    setLoadingLeaderboard(false);
  };

  useEffect(() => {
    loadLeaderboardData();
  }, []);

  // Sync state to local storage to keep state across refreshes
  useEffect(() => {
    if (studentName) {
      localStorage.setItem("nosql_active_student", studentName);
    } else {
      localStorage.removeItem("nosql_active_student");
    }
  }, [studentName]);

  useEffect(() => {
    localStorage.setItem("nosql_current_section", currentSection);
  }, [currentSection]);

  useEffect(() => {
    localStorage.setItem("nosql_active_tab", activeTabId.toString());
  }, [activeTabId]);

  useEffect(() => {
    localStorage.setItem("nosql_completed_pre", completedPre.toString());
  }, [completedPre]);

  useEffect(() => {
    localStorage.setItem("nosql_completed_post", completedPost.toString());
  }, [completedPost]);

  useEffect(() => {
    localStorage.setItem("nosql_pre_score", preScore.toString());
  }, [preScore]);

  useEffect(() => {
    localStorage.setItem("nosql_post_score", postScore.toString());
  }, [postScore]);

  // Handle student login
  const handleLogin = (name: string) => {
    setStudentName(name);
    // If logging in for the first time or different student, reset/load progress
    const savedForThisUser = localStorage.getItem(`nosql_student_${name}`);
    if (savedForThisUser) {
      try {
        const parsed = JSON.parse(savedForThisUser);
        setCompletedPre(parsed.completedPre || false);
        setCompletedPost(parsed.completedPost || false);
        setPreScore(parsed.preScore || 0);
        setPostScore(parsed.postScore || 0);
        setCurrentSection(parsed.completedPre ? "content" : "pre");
        setActiveTabId(parsed.activeTabId || 1);
      } catch (e) {
        // Fallback
      }
    } else {
      // Clear for new user
      setCompletedPre(false);
      setCompletedPost(false);
      setPreScore(0);
      setPostScore(0);
      setCurrentSection("pre");
      setActiveTabId(1);
    }

    Swal.fire({
      title: "ยินดีต้อนรับเข้าเรียน! 👋",
      text: `สวัสดีครับคุณ ${name} พร้อมเข้าศึกษาเรื่องชนิดของเครื่องมือจัดเก็บข้อมูล NoSQL แล้ว!`,
      icon: "success",
      confirmButtonText: "เริ่มต้นกันเลย",
      confirmButtonColor: "#4F46E5"
    });
  };

  // Keep a record of current user progress in background
  useEffect(() => {
    if (studentName) {
      const stateObj = {
        completedPre,
        completedPost,
        preScore,
        postScore,
        activeTabId
      };
      localStorage.setItem(`nosql_student_${studentName}`, JSON.stringify(stateObj));
    }
  }, [studentName, completedPre, completedPost, preScore, postScore, activeTabId]);

  // Handle student logout
  const handleLogout = () => {
    Swal.fire({
      title: "ยืนยันการออกจากระบบ?",
      text: "คุณสามารถกลับเข้ามาเรียนรู้และทำกิจกรรมต่อได้ทุกเมื่อด้วยชื่อเดิมของคุณ",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "ออกจากระบบ",
      cancelButtonText: "ยกเลิก",
      confirmButtonColor: "#EF4444",
      cancelButtonColor: "#6B7280"
    }).then((result) => {
      if (result.isConfirmed) {
        setStudentName(null);
        setCompletedPre(false);
        setCompletedPost(false);
        setPreScore(0);
        setPostScore(0);
        setCurrentSection("pre");
        setActiveTabId(1);
        localStorage.removeItem("nosql_active_student");
        localStorage.removeItem("nosql_current_section");
        localStorage.removeItem("nosql_active_tab");
        localStorage.removeItem("nosql_completed_pre");
        localStorage.removeItem("nosql_completed_post");
        localStorage.removeItem("nosql_pre_score");
        localStorage.removeItem("nosql_post_score");
        
        Swal.fire({
          title: "ออกจากระบบสำเร็จ",
          icon: "success",
          timer: 1500,
          showConfirmButton: false
        });
      }
    });
  };

  // Complete pre-test
  const handlePreComplete = (score: number) => {
    setPreScore(score);
    setCompletedPre(true);
    setCurrentSection("content");
    setActiveTabId(1);

    Swal.fire({
      title: "ทำแบบทดสอบก่อนเรียนเสร็จสิ้น! 🎉",
      html: `<p class="text-sm">คุณทำคะแนนได้ <strong>${score} / 10</strong> คะแนน</p>
             <p class="text-xs text-indigo-600 mt-2 font-bold">ระบบปลดล็อกบทเรียนทั้ง 18 แท็ป และ กิจกรรมจับคู่คีย์-แวลูให้คุณเรียบร้อยแล้ว!</p>`,
      icon: "success",
      confirmButtonText: "เข้าสู่บทเรียนแท็ปที่ 1",
      confirmButtonColor: "#4F46E5"
    });
  };

  // Complete post-test
  const handlePostComplete = (score: number) => {
    setPostScore(score);
    setCompletedPost(true);
    setCurrentSection("progress");

    Swal.fire({
      title: "การทดสอบหลังเรียนเสร็จสมบูรณ์! 🏆",
      html: `<p class="text-sm">คุณทำคะแนนได้ <strong>${score} / 10</strong> คะแนน</p>
             <p class="text-xs text-emerald-600 mt-2 font-bold">ยอดเยี่ยมมากครับ! ระบบจะนำไปเปรียบเทียบพัฒนาการและบันทึกลงในระบบคลาวด์</p>`,
      icon: "success",
      confirmButtonText: "ไปที่รายงานผลสรุป",
      confirmButtonColor: "#10B981"
    });
  };

  // Content Navigation
  const handleNextTab = () => {
    if (activeTabId < lessonTabs.length) {
      setActiveTabId(prev => prev + 1);
    }
  };

  const handlePrevTab = () => {
    if (activeTabId > 1) {
      setActiveTabId(prev => prev - 1);
    }
  };

  const activeTab = lessonTabs.find(t => t.id === activeTabId) || lessonTabs[0];

  return (
    <div className="fixed inset-0 overflow-hidden font-sans bg-sky-100 flex items-center justify-center p-0">
      
      {/* Animated Clouds Background / Ambient Circles */}
      <div className="absolute w-64 h-32 bg-white/60 blur-3xl rounded-full -top-10 -left-10 pointer-events-none"></div>
      <div className="absolute w-96 h-48 bg-white/60 blur-3xl rounded-full top-1/4 -right-20 pointer-events-none"></div>
      <div className="absolute w-72 h-36 bg-white/60 blur-3xl rounded-full bottom-10 left-1/3 pointer-events-none"></div>
      
      {/* --- Floating Clouds Background Elements --- */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        
        {/* Cloud 1 - Slow */}
        <div className="absolute top-12 left-0 cloud-slow opacity-40">
          <svg className="fill-white" viewBox="0 0 100 100" width="160" height="100">
            <path d="M10,60 C5,60 1,55 1,50 C1,45 5,40 10,40 C12,30 20,20 30,20 C42,20 50,30 52,35 C58,30 68,30 72,35 C78,35 84,40 85,47 C92,47 98,52 98,59 C98,66 92,71 85,71 L10,71 Z" />
          </svg>
        </div>

        {/* Cloud 2 - Medium */}
        <div className="absolute top-48 left-0 cloud-medium opacity-50">
          <svg className="fill-white" viewBox="0 0 100 100" width="220" height="120">
            <path d="M10,60 C5,60 1,55 1,50 C1,45 5,40 10,40 C12,30 20,20 30,20 C42,20 50,30 52,35 C58,30 68,30 72,35 C78,35 84,40 85,47 C92,47 98,52 98,59 C98,66 92,71 85,71 L10,71 Z" />
          </svg>
        </div>

        {/* Cloud 3 - Fast */}
        <div className="absolute top-1/3 left-0 cloud-fast opacity-35">
          <svg className="fill-white" viewBox="0 0 100 100" width="120" height="70">
            <path d="M10,60 C5,60 1,55 1,50 C1,45 5,40 10,40 C12,30 20,20 30,20 C42,20 50,30 52,35 C58,30 68,30 72,35 C78,35 84,40 85,47 C92,47 98,52 98,59 C98,66 92,71 85,71 L10,71 Z" />
          </svg>
        </div>

        {/* Cloud 4 - Medium */}
        <div className="absolute top-2/3 left-0 cloud-medium opacity-45">
          <svg className="fill-white" viewBox="0 0 100 100" width="190" height="110">
            <path d="M10,60 C5,60 1,55 1,50 C1,45 5,40 10,40 C12,30 20,20 30,20 C42,20 50,30 52,35 C58,30 68,30 72,35 C78,35 84,40 85,47 C92,47 98,52 98,59 C98,66 92,71 85,71 L10,71 Z" />
          </svg>
        </div>
        
      </div>

      {/* --- Main App Screen Controller --- */}
      {studentName === null ? (
        // Render beautiful Login Dashboard
        <div className="relative w-full h-full overflow-y-auto flex flex-col justify-start items-center py-6 px-4 z-10 custom-scrollbar">
          <Login 
            onLogin={handleLogin}
            leaderboard={leaderboard}
            loadingLeaderboard={loadingLeaderboard}
          />
          <footer className="mt-auto py-4 text-center text-xs text-blue-900/40 font-semibold select-none">
            © 2026 Copyright | พัฒนาโดย ครูเทคโนโลยีสารสนเทศ ฐานข้อมูลที่ไม่ใช่เชิงสัมพันธ์ ปวช.1
          </footer>
        </div>
      ) : (
        // Render Classroom Workspace inside sleek container
        <div className="relative w-full h-full lg:max-w-[1240px] lg:max-h-[820px] lg:rounded-[32px] flex flex-col lg:flex-row overflow-hidden shadow-2xl border border-white/30 bg-white/10 backdrop-blur-md z-10">
          
          {/* Left Navigation Sidebar */}
          <Sidebar
            currentSection={currentSection}
            activeTabId={activeTabId}
            completedPre={completedPre}
            completedPost={completedPost}
            onNavigate={(section, tabId) => {
              setCurrentSection(section);
              if (tabId) {
                setActiveTabId(tabId);
              }
            }}
            onLogout={handleLogout}
            lessonTabs={lessonTabs}
            studentName={studentName}
          />

          {/* Right Main Content Area */}
          <main className="flex-1 flex flex-col overflow-hidden">
            
            {/* Top Header inside main content */}
            <header className="p-6 bg-white/60 backdrop-blur-md border-b border-white/20 flex justify-between items-center shrink-0">
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-blue-900">ชนิดของเครื่องมือจัดเก็บข้อมูล NoSQL</h1>
                <p className="text-xs md:text-sm text-blue-700 opacity-80">วิชา: ฐานข้อมูลที่ไม่ใช่เชิงสัมพันธ์ | ระดับชั้น ปวช.1</p>
              </div>
              <div className="flex items-center gap-3 bg-white/85 px-4 py-2 rounded-2xl shadow-sm border border-white/40">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold text-blue-900 uppercase tracking-tighter">{studentName}</p>
                  <p className="text-[10px] text-green-600 font-bold">ID: {studentName ? `672040${(studentName.charCodeAt(0) * 11) % 1000}` : "672040001"}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-400 border-2 border-white shadow-sm flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {studentName ? studentName[0].toUpperCase() : "N"}
                </div>
              </div>
            </header>

            {/* Scrollable content container */}
            <div className="flex-1 p-4 md:p-8 overflow-y-auto custom-scrollbar space-y-6">
              
              {/* Warning header if pre-test is not completed */}
              {!completedPre && currentSection !== "pre" && (
                <div className="max-w-3xl mx-auto mb-6 bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl flex items-center gap-3 shadow-sm font-semibold text-sm">
                  <Lock className="w-5 h-5 text-rose-500 animate-bounce shrink-0" />
                  <div>
                    กรุณาทำแบบทดสอบก่อนเรียนให้เสร็จสมบูรณ์ก่อน เพื่อเปิดระบบบทเรียนเนื้อหาความรู้ 18 แท็ป และ กิจกรรมทั้งหมดของวิชา NoSQL
                  </div>
                </div>
              )}

              {/* Display relevant components in Slot */}
              {currentSection === "pre" && (
                <Quiz
                  isPostTest={false}
                  studentName={studentName}
                  onComplete={handlePreComplete}
                />
              )}

              {currentSection === "content" && completedPre && (
                <ContentTabs
                  tab={activeTab}
                  onNextTab={handleNextTab}
                  onPrevTab={handlePrevTab}
                  isFirst={activeTabId === 1}
                  isLast={activeTabId === lessonTabs.length}
                />
              )}

              {currentSection === "game" && completedPre && (
                <Game />
              )}

              {currentSection === "post" && completedPre && (
                <Quiz
                  isPostTest={true}
                  studentName={studentName}
                  onComplete={handlePostComplete}
                />
              )}

              {currentSection === "progress" && completedPre && (
                <ProgressReport
                  studentName={studentName}
                  preScore={preScore}
                  postScore={postScore}
                  onRefreshLeaderboard={loadLeaderboardData}
                />
              )}

            </div>

            {/* Site Footer Inside Workspace */}
            <footer className="px-8 py-3 text-center text-[10px] sm:text-xs text-blue-900/40 font-semibold border-t border-white/25 bg-white/20">
              © 2026 Copyright | พัฒนาโดย ครูเทคโนโลยีสารสนเทศ ฐานข้อมูลที่ไม่ใช่เชิงสัมพันธ์ ปวช.1
            </footer>

          </main>
        </div>
      )}

    </div>
  );
}
