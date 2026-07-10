import React, { useState } from "react";
import { motion } from "motion/react";
import { BookOpen, Video, Code, Check, ArrowRight, Copy, Share2, Award, ArrowLeft } from "lucide-react";
import { LessonTab } from "../types";
import Swal from "sweetalert2";

interface ContentTabsProps {
  tab: LessonTab;
  onNextTab?: () => void;
  onPrevTab?: () => void;
  isFirst: boolean;
  isLast: boolean;
}

export default function ContentTabs({ tab, onNextTab, onPrevTab, isFirst, isLast }: ContentTabsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    Swal.fire({
      title: "คัดลอกสำเร็จ!",
      text: "คัดลอกตัวอย่างคำสั่งไปยังคลิปบอร์ดแล้ว",
      icon: "success",
      timer: 1500,
      showConfirmButton: false,
      toast: true,
      position: "top-end"
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-2 relative z-10">
      
      {/* Tab Header Card */}
      <motion.div
        key={tab.id + "-header"}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 backdrop-blur-xl rounded-[32px] p-6 md:p-8 shadow-xl border border-white/40 mb-6 relative overflow-hidden"
      >
        {/* Soft color glowing blob in the background corresponding to tab's mood */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white shadow-md flex items-center justify-center text-3xl shrink-0 transform hover:scale-110 transition-transform duration-200 border border-blue-50">
              {tab.emoji}
            </div>
            <div>
              <span className="px-3 py-1 bg-blue-50 text-blue-800 font-bold rounded-full text-xs border border-blue-100">
                บทความที่ {tab.id} / 18
              </span>
              <h2 className="text-2xl font-extrabold text-blue-900 mt-1.5 leading-tight">
                {tab.title}
              </h2>
            </div>
          </div>
        </div>

        {/* Paragraphs */}
        <div className="mt-6 space-y-4 text-blue-950 leading-relaxed text-base font-medium">
          {tab.content.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </motion.div>

      {/* Concepts Grid / Highlights */}
      {tab.concepts && tab.concepts.length > 0 && (
        <div className="mb-6">
          <h3 className="text-base font-bold text-blue-900 px-1 mb-3 flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-600 animate-pulse" /> สรุปประเด็นและคีย์เวิร์ดสำคัญ (Key Concepts)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {tab.concepts.map((concept, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -4, scale: 1.02 }}
                className="bg-white/80 backdrop-blur-xl border border-white/40 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all duration-300 flex items-start gap-3"
              >
                <div className="text-2xl p-1.5 bg-blue-50/55 rounded-xl shrink-0">{concept.emoji}</div>
                <div>
                  <h4 className="font-bold text-blue-950 text-sm">{concept.title}</h4>
                  <p className="text-blue-850/70 text-xs mt-1 leading-relaxed font-medium">{concept.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Code Snippet Column if available */}
      {tab.exampleCode && (
        <div className="mb-6 bg-blue-950 rounded-3xl p-5 shadow-lg border border-white/10 relative">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
            <span className="text-xs font-bold text-blue-300 flex items-center gap-2 font-mono">
              <Code className="w-4 h-4 text-cyan-400" />
              EXAMPLE_DATABASE_CODE
            </span>
            <button
              onClick={() => handleCopyCode(tab.exampleCode || "")}
              className="px-3 py-1.5 bg-white/10 text-white hover:bg-white/20 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "คัดลอกแล้ว" : "คัดลอกโค้ด"}
            </button>
          </div>
          <pre className="text-sm font-mono text-emerald-400 overflow-x-auto leading-relaxed max-h-72 p-2 rounded custom-scrollbar">
            <code>{tab.exampleCode}</code>
          </pre>
        </div>
      )}

      {/* Video Embed Section if available */}
      {tab.videoUrl && (
        <div className="mb-8 bg-white/80 backdrop-blur-xl rounded-[32px] p-5 md:p-6 shadow-xl border border-white/40">
          <h3 className="text-base font-bold text-blue-900 flex items-center gap-2 mb-4">
            <div className="p-2 bg-rose-500/10 rounded-xl text-rose-500">
              <Video className="w-5 h-5 animate-pulse" />
            </div>
            วิดีโอประกอบการเรียนรู้ (Media Learning Slot)
          </h3>
          <div className="relative aspect-video w-full rounded-2xl overflow-hidden shadow-md border border-blue-100">
            <iframe
              src={tab.videoUrl}
              title={tab.title}
              className="absolute top-0 left-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
          <p className="text-blue-800/50 text-xs font-semibold mt-3 text-center">
            *วิดีโอจาก YouTube เพื่อเสริมความเข้าใจเพิ่มเติมเกี่ยวกับบทเรียน {tab.title}
          </p>
        </div>
      )}

      {/* Next/Prev Navigation Buttons */}
      <div className="flex items-center justify-between mt-8 pb-12">
        <button
          onClick={onPrevTab}
          disabled={isFirst}
          className={`px-5 py-3 rounded-2xl text-sm font-bold flex items-center gap-2 border shadow-sm transition-all duration-200 cursor-pointer
            ${isFirst 
              ? "bg-blue-50/50 text-blue-300 border-blue-100 cursor-not-allowed shadow-none" 
              : "bg-white/70 hover:bg-white text-blue-900 border-white/45 hover:scale-105 active:scale-95"}`}
        >
          <ArrowLeft className="w-4 h-4" /> บทเรียนก่อนหน้า
        </button>

        <button
          onClick={onNextTab}
          disabled={isLast}
          className={`px-6 py-3.5 rounded-2xl text-sm font-bold flex items-center gap-2 shadow-lg transition-all duration-200 cursor-pointer
            ${isLast 
              ? "bg-blue-50/50 text-blue-300 cursor-not-allowed shadow-none" 
              : "bg-blue-600 hover:bg-blue-700 text-white hover:scale-105 hover:shadow-blue-500/20 active:scale-95"}`}
        >
          {isLast ? "สิ้นสุดบทเรียนแล้ว" : "เข้าสู่บทเรียนถัดไป"}
          {!isLast && <ArrowRight className="w-4 h-4" />}
        </button>
      </div>

    </div>
  );
}
