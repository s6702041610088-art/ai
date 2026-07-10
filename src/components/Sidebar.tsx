import React, { useState } from "react";
import { 
  GraduationCap, 
  Lock, 
  Check, 
  BookOpen, 
  Gamepad2, 
  FileCheck2, 
  TrendingUp, 
  LogOut,
  ChevronRight,
  Menu,
  X,
  Compass
} from "lucide-react";
import { LessonTab } from "../types";

interface SidebarProps {
  currentSection: string;
  activeTabId: number;
  completedPre: boolean;
  completedPost: boolean;
  onNavigate: (section: string, tabId?: number) => void;
  onLogout: () => void;
  lessonTabs: LessonTab[];
  studentName: string;
}

export default function Sidebar({
  currentSection,
  activeTabId,
  completedPre,
  completedPost,
  onNavigate,
  onLogout,
  lessonTabs,
  studentName
}: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (section: string, tabId?: number) => {
    // If not completed pre-test, block navigating to everything else except pre-test itself
    if (section !== "pre" && !completedPre) {
      // Swallowed locally or we can let App handle warning. Let's do nothing or show warning.
      return;
    }
    onNavigate(section, tabId);
    setMobileOpen(false);
  };

  const menuItems = [
    {
      id: "pre",
      label: "แบบทดสอบก่อนเรียน",
      icon: <GraduationCap className="w-5 h-5" />,
      completed: completedPre,
      isLocked: false
    },
    {
      id: "game",
      label: "เกมจับคู่ท้าประลอง",
      icon: <Gamepad2 className="w-5 h-5" />,
      completed: false,
      isLocked: !completedPre
    },
    {
      id: "post",
      label: "แบบทดสอบหลังเรียน",
      icon: <FileCheck2 className="w-5 h-5" />,
      completed: completedPost,
      isLocked: !completedPre
    },
    {
      id: "progress",
      label: "คะแนนและการพัฒนา",
      icon: <TrendingUp className="w-5 h-5" />,
      completed: completedPost,
      isLocked: !completedPre
    }
  ];

  return (
    <>
      {/* Mobile top navigation bar */}
      <div className="lg:hidden w-full bg-white/70 backdrop-blur border-b border-indigo-100 px-4 py-3.5 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <Compass className="w-6 h-6 text-indigo-600" />
          <div>
            <h1 className="text-sm font-bold text-slate-800 line-clamp-1">ชนิดของเครื่องมือจัดเก็บข้อมูล</h1>
            <p className="text-[10px] text-slate-500 font-semibold">ปวช.1 • ฐานข้อมูล NoSQL</p>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar overlay for mobile */}
      {mobileOpen && (
        <div 
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-40"
        />
      )}

      {/* Sidebar container */}
      <aside className={`
        fixed lg:sticky top-0 left-0 bottom-0 z-50
        w-80 h-full max-h-screen lg:h-screen
        bg-white/40 backdrop-blur-lg border-r border-white/20
        flex flex-col overflow-hidden
        transition-transform duration-300 ease-in-out
        ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}>
        {/* Sidebar Header Brand */}
        <div className="p-6 border-b border-white/20 bg-gradient-to-b from-white/30 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white text-xl shadow-lg shrink-0">
              📚
            </div>
            <div>
              <h2 className="font-bold text-blue-900 leading-tight text-sm">
                บทเรียนออนไลน์ <br />
                <span className="text-xs font-normal opacity-75">Vocational Level 1</span>
              </h2>
            </div>
          </div>
          
          <div className="mt-4 bg-white/50 backdrop-blur-md rounded-2xl p-3 border border-white/45 shadow-sm">
            <p className="text-[11px] text-blue-800 font-bold opacity-60">ชื่อวิชา:</p>
            <p className="text-xs font-bold text-blue-900">ฐานข้อมูลที่ไม่ใช่เชิงสัมพันธ์</p>
            <p className="text-[11px] text-blue-800 font-bold mt-1.5 opacity-60">หัวข้อบทเรียน:</p>
            <p className="text-xs font-bold text-blue-700">ชนิดของเครื่องมือจัดเก็บข้อมูล NoSQL</p>
          </div>
        </div>

        {/* Sidebar Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 custom-scrollbar">
          {/* Active Student Info Badge */}
          <div className="px-3 py-2 bg-blue-500/10 border border-blue-100 rounded-xl text-center">
            <p className="text-[10px] text-blue-800 font-bold">👤 กำลังเรียนรู้ในนาม:</p>
            <p className="text-sm font-bold text-blue-950 mt-0.5 truncate">{studentName}</p>
          </div>

          {/* Core Quiz & Interaction Navigation */}
          <div className="space-y-1.5">
            <h3 className="text-[10px] uppercase tracking-widest text-blue-800 font-bold mb-2 opacity-50 px-3">
              ส่วนประเมินและทักษะ
            </h3>
            {menuItems.map(item => {
              const isActive = currentSection === item.id;
              
              let activeColorClass = "bg-blue-600 text-white shadow-lg";
              if (item.id === "pre") activeColorClass = "bg-orange-400 text-white shadow-md";
              if (item.id === "game") activeColorClass = "bg-green-500 text-white shadow-md";
              if (item.id === "post") activeColorClass = "bg-blue-600 text-white shadow-lg";
              if (item.id === "progress") activeColorClass = "bg-teal-500 text-white shadow-md";

              return (
                <button
                  key={item.id}
                  disabled={item.isLocked}
                  onClick={() => handleNav(item.id)}
                  className={`w-full px-3 py-2.5 rounded-2xl flex items-center justify-between text-xs font-bold transition-all duration-200
                    ${item.isLocked 
                      ? "opacity-50 cursor-not-allowed text-slate-400 hover:bg-transparent" 
                      : isActive 
                        ? `${activeColorClass}` 
                        : "bg-white/60 hover:bg-white text-blue-900 hover:text-blue-950 shadow-xs"}`}
                >
                  <div className="flex items-center gap-2.5">
                    {item.isLocked ? <Lock className="w-4 h-4 text-slate-400" /> : item.icon}
                    <span>{item.label}</span>
                  </div>
                  {item.completed && !item.isLocked && (
                    <Check className="w-4 h-4 text-emerald-600 bg-emerald-100 rounded-full p-0.5 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* 18 Content Tabs Navigation */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-3 mb-2">
              <h3 className="text-[10px] uppercase tracking-widest text-blue-800 font-bold opacity-50">
                เนื้อหาบทเรียน (18 แท็ป)
              </h3>
              {!completedPre && (
                <span className="text-[9px] font-bold text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                  <Lock className="w-2.5 h-2.5" /> ล็อกอยู่
                </span>
              )}
            </div>

            <div className="space-y-1 max-h-96 overflow-y-auto pr-1 custom-scrollbar">
              {lessonTabs.map((tab) => {
                const isTabActive = currentSection === "content" && activeTabId === tab.id;
                
                return (
                  <button
                    key={tab.id}
                    disabled={!completedPre}
                    onClick={() => handleNav("content", tab.id)}
                    className={`w-full text-left px-3 py-2 rounded-xl flex items-center gap-2 transition-all duration-150 text-xs font-semibold
                      ${!completedPre 
                        ? "opacity-45 cursor-not-allowed text-slate-400 hover:bg-transparent" 
                        : isTabActive 
                          ? "bg-blue-600 text-white font-bold shadow-lg" 
                          : "bg-white/40 hover:bg-white text-blue-900 hover:text-blue-950"}`}
                  >
                    <span className="shrink-0 text-sm">{tab.emoji}</span>
                    <span className="truncate">{tab.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar Footer & Logout */}
        <div className="p-4 border-t border-white/20 bg-gradient-to-t from-white/20 to-transparent">
          <button
            onClick={onLogout}
            className="w-full px-4 py-3 bg-red-100 text-red-600 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-red-200 transition-colors shadow-sm cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> ออกจากระบบบทเรียน
          </button>
          
          <p className="text-[10px] text-blue-900/40 font-semibold text-center mt-3">
            © 2026 Copyright | พัฒนาโดย ครูเทคโนโลยีสารสนเทศ
          </p>
        </div>
      </aside>
    </>
  );
}
