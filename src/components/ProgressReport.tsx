import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { TrendingUp, Award, Send, CheckCircle2, Copy, FileCode, Clock, Star, Loader2, RefreshCw } from "lucide-react";
import { saveToGoogleSheets } from "../lib/sheets";
import Swal from "sweetalert2";

interface ProgressReportProps {
  studentName: string;
  preScore: number;
  postScore: number;
  onRefreshLeaderboard: () => void;
}

export default function ProgressReport({
  studentName,
  preScore,
  postScore,
  onRefreshLeaderboard
}: ProgressReportProps) {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copiedGS, setCopiedGS] = useState(false);

  const improvement = postScore - preScore;

  // Compute quality level based on post test score
  let qualityClass = "ต้องทบทวนบทเรียนอีกครั้ง";
  let qualityColor = "text-rose-950 bg-rose-50/80 border-rose-200/60";
  let qualityDesc = "นักเรียนทำคะแนนได้ต่ำกว่าครึ่งหนึ่ง แนะนำให้ลองย้อนกลับไปอ่านบทเรียน NoSQL 18 แท็ปอีกครั้งเพื่อความเข้าใจที่ดียิ่งขึ้นนะครับ!";
  let starsCount = 1;

  if (postScore >= 9) {
    qualityClass = "ดีเยี่ยม (Excellent)";
    qualityColor = "text-green-950 bg-green-50/80 border-green-200/60";
    qualityDesc = "สุดยอดความเชี่ยวชาญ! คุณมีความรู้ลึกซึ้งเกี่ยวกับการจัดเก็บข้อมูลแบบ NoSQL เหมาะสำหรับงานสเกลใหญ่ระดับสากล!";
    starsCount = 3;
  } else if (postScore >= 7) {
    qualityClass = "ดีมาก (Very Good)";
    qualityColor = "text-blue-950 bg-blue-50/80 border-blue-200/60";
    qualityDesc = "เก่งมากครับ! คุณมีความสามารถและความเข้าใจในความแตกต่างและการประยุกต์ใช้เครื่องมือจัดเก็บข้อมูลได้อย่างถูกต้อง";
    starsCount = 2;
  } else if (postScore >= 5) {
    qualityClass = "ผ่านการประเมิน (Passed)";
    qualityColor = "text-amber-950 bg-amber-50/80 border-amber-200/60";
    qualityDesc = "ผ่านเกณฑ์มาตรฐานครับ! ยินดีด้วยที่เข้าใจคอนเซปต์พื้นฐาน NoSQL แต่ทวนบทเรียนบ่อยๆ จะช่วยให้ออกแบบได้เก่งขึ้น";
    starsCount = 2;
  }

  // Google Apps Script code to display for the user
  const googleAppsScriptCode = `// ----------------------------------------------------
// GOOGLE APPS SCRIPT (GS) FOR NOSQL LEARNING DATABASE
// ----------------------------------------------------
// 1. สร้าง Google Sheet เปล่า
// 2. ไปที่เมนู "Extensions" (ส่วนขยาย) -> "Apps Script"
// 3. วางโค้ดนี้ลงไปในไฟล์ Code.gs แล้วกดเซฟ
// 4. กดปุ่ม "Deploy" -> "New deployment" 
// 5. เลือกประเภท "Web app"
// 6. ตั้งค่า: Execute as: "Me", Who has access: "Anyone"
// 7. คัดลอก Web App URL ไปใส่ในแอปพลิเคชันของคุณ
// ----------------------------------------------------

function doGet(e) {
  var sheets = SpreadsheetApp.getActiveSpreadsheet().getSheets();
  var sheet = sheets[0]; // ใช้ชีตแรกเสมอเพื่อให้ทำงานได้ถูกต้องแม่นยำทุกกรณี
  var data = sheet.getDataRange().getValues();
  var result = [];
  
  // โหลดรายชื่อผู้ร่วมทดสอบทั้งหมด (ข้ามหัวตาราง i=0)
  for (var i = 1; i < data.length; i++) {
    result.push({
      name: data[i][0],
      preScore: data[i][1],
      postScore: data[i][2],
      improvement: data[i][3],
      qualityClass: data[i][4],
      timestamp: data[i][5]
    });
  }
  
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON)
    .setHeader("Access-Control-Allow-Origin", "*");
}

function doPost(e) {
  try {
    var sheets = SpreadsheetApp.getActiveSpreadsheet().getSheets();
    var sheet = sheets[0]; // ใช้ชีตแรกเสมอเพื่อให้ทำงานได้ถูกต้องแม่นยำทุกกรณี
    var params = JSON.parse(e.postData.contents);
    
    var name = params.name;
    var preScore = parseInt(params.preScore) || 0;
    var postScore = parseInt(params.postScore) || 0;
    var improvement = postScore - preScore;
    var qualityClass = params.qualityClass;
    var timestamp = params.timestamp || new Date().toLocaleString("th-TH");
    
    // ตรวจสอบแถวว่างแรก หรือเพิ่มคอลัมน์ [ชื่อ, ก่อนเรียน, หลังเรียน, พัฒนาการ, ผลประเมิน, วันเวลา]
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["ชื่อ-สกุล", "ก่อนเรียน", "หลังเรียน", "พัฒนาการ", "ระดับผลประเมิน", "วันเวลาบันทึก"]);
    }
    
    sheet.appendRow([name, preScore, postScore, improvement, qualityClass, timestamp]);
    
    return ContentService.createTextOutput(JSON.stringify({ status: "success", message: "Saved Successfully" }))
      .setMimeType(ContentService.MimeType.JSON)
      .setHeader("Access-Control-Allow-Origin", "*");
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON)
      .setHeader("Access-Control-Allow-Origin", "*");
  }
}`;

  const handleSaveToSheets = async () => {
    setSaving(true);
    // Visual alert starting
    Swal.fire({
      title: "กำลังบันทึกข้อมูล...",
      text: "ระบบกำลังส่งรายงานคะแนนไปยัง Google Sheet คลาวด์ดาต้าเบส",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    const success = await saveToGoogleSheets(
      studentName,
      preScore,
      postScore,
      improvement,
      qualityClass
    );

    setSaving(false);
    Swal.close();

    if (success) {
      setSaved(true);
      onRefreshLeaderboard();
      Swal.fire({
        title: "บันทึกสำเร็จ! 🚀",
        text: "ส่งคะแนนของ " + studentName + " ไปยัง Google Sheets เรียบร้อยแล้ว สถิติตารางผู้นำอัปเดตเรียลไทม์!",
        icon: "success",
        confirmButtonText: "ยอดเยี่ยมมาก",
        confirmButtonColor: "#10B981"
      });
    } else {
      Swal.fire({
        title: "พบข้อขัดข้อง",
        text: "ไม่สามารถส่งข้อมูลไปยังคลาวด์ได้ชั่วคราว แต่สถิติของคุณได้รับการบันทึกในบราวเซอร์เครื่องนี้เรียบร้อยแล้ว!",
        icon: "info",
        confirmButtonText: "รับทราบ",
        confirmButtonColor: "#3B82F6"
      });
    }
  };

  // Auto-save on mount if not saved already
  useEffect(() => {
    if (!saved) {
      handleSaveToSheets();
    }
  }, []);

  const copyAppsScript = () => {
    navigator.clipboard.writeText(googleAppsScriptCode);
    setCopiedGS(true);
    Swal.fire({
      title: "คัดลอกโค้ดสำเร็จ!",
      text: "นำโค้ด Apps Script ไปวางใน Google Sheet ของคุณเพื่อเริ่มเก็บข้อมูลจริงได้ทันที",
      icon: "success",
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: "top-end"
    });
    setTimeout(() => setCopiedGS(false), 3000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-2 relative z-10 space-y-6">
      
      {/* Overview Banner Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 backdrop-blur-xl rounded-[32px] p-6 md:p-8 shadow-xl border border-white/40 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none"></div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="px-3 py-1 bg-blue-50 text-blue-800 font-bold rounded-full text-xs border border-blue-100">
              📊 สรุปผลสัมฤทธิ์ทางการเรียนรู้ออนไลน์
            </span>
            <h2 className="text-2xl font-extrabold text-blue-900 mt-1">
              ยินดีด้วยครับ, {studentName}!
            </h2>
            <p className="text-blue-700/80 text-sm font-medium">
              คุณได้เรียนรู้เนื้อหาครบถ้วนทั้ง 18 บทเรียน และทำการประเมินก่อนเรียน-หลังเรียนเสร็จสิ้น
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {Array.from({ length: starsCount }).map((_, i) => (
              <Star key={i} className="w-6 h-6 fill-amber-400 text-amber-400 animate-bounce" />
            ))}
          </div>
        </div>
      </motion.div>

      {/* Score Comparison Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Pre test card */}
        <motion.div
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/80 backdrop-blur-xl rounded-[32px] p-6 shadow-xl border border-white/40 text-center flex flex-col justify-between"
        >
          <div className="text-blue-900/60 text-xs font-bold uppercase tracking-wider">คะแนนสอบก่อนเรียน</div>
          <div className="my-4">
            <span className="text-5xl font-black text-blue-900 font-mono">{preScore}</span>
            <span className="text-blue-400 font-bold text-lg"> / 10</span>
          </div>
          <div className="text-xs text-blue-800 font-medium">คะแนนแรกเข้าสู่บทเรียน</div>
        </motion.div>

        {/* Post test card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-blue-50/80 backdrop-blur-xl rounded-[32px] p-6 shadow-xl border border-blue-100 text-center flex flex-col justify-between relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/10 rounded-full blur-xl pointer-events-none"></div>
          <div className="text-blue-700 text-xs font-bold uppercase tracking-wider">คะแนนสอบหลังเรียน</div>
          <div className="my-4">
            <span className="text-5xl font-black text-blue-600 font-mono">{postScore}</span>
            <span className="text-indigo-400 font-bold text-lg"> / 10</span>
          </div>
          <div className="text-xs text-indigo-500 font-medium font-bold">สำเร็จหลังเรียนรู้ 18 แท็ป</div>
        </motion.div>

        {/* Development Growth Card */}
        <motion.div
          initial={{ opacity: 0, x: 15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-emerald-50/80 backdrop-blur-xl rounded-[32px] p-6 shadow-xl border border-emerald-100 text-center flex flex-col justify-between"
        >
          <div className="text-emerald-700 text-xs font-bold uppercase tracking-wider">อัตราการพัฒนาการเรียนรู้</div>
          <div className="my-4">
            <span className="text-5xl font-black text-emerald-600 font-mono">+{improvement}</span>
            <span className="text-emerald-400 font-bold text-lg"> แต้ม</span>
          </div>
          <div className="text-xs text-emerald-600 font-bold flex items-center justify-center gap-1">
            <TrendingUp className="w-4 h-4" /> มีพัฒนาการด้านความรู้สูงขึ้น!
          </div>
        </motion.div>
      </div>

      {/* Level Quality Assessment banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className={`rounded-[32px] p-6 border-2 flex flex-col sm:flex-row items-center gap-5 shadow-lg ${qualityColor}`}
      >
        <div className="p-3.5 bg-white rounded-2xl shadow-md shrink-0">
          <Award className="w-10 h-10 text-blue-600 animate-pulse" />
        </div>
        <div>
          <div className="text-xs font-bold opacity-75">ระดับคุณภาพที่ได้:</div>
          <h3 className="text-xl font-black mt-0.5">{qualityClass}</h3>
          <p className="text-sm font-semibold mt-1.5 opacity-90 leading-relaxed">
            {qualityDesc}
          </p>
        </div>
      </motion.div>

      {/* Google Sheets Synchronization Board */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white/80 backdrop-blur-xl rounded-[32px] p-6 shadow-xl border border-white/40 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-blue-100 pb-4">
          <div>
            <h3 className="font-bold text-blue-900 flex items-center gap-2 text-base">
              🌐 คลาวด์ดาต้าเบสซิงโครไนซ์ (Google Sheets)
            </h3>
            <p className="text-xs text-blue-700/60 mt-1">คะแนนและความก้าวหน้าจะเชื่อมโยงลงในชีตของทางวิชาการ</p>
          </div>

          <div className="flex items-center gap-2">
            {saved ? (
              <span className="px-3.5 py-1.5 bg-emerald-100 text-emerald-700 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm border border-emerald-200">
                <CheckCircle2 className="w-4 h-4" /> บันทึกสำเร็จ
              </span>
            ) : (
              <span className="px-3.5 py-1.5 bg-amber-50 text-amber-700 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm border border-amber-200 animate-pulse">
                <Loader2 className="w-4 h-4 animate-spin" /> อยู่ระหว่างการซิงค์
              </span>
            )}

            <button
              onClick={handleSaveToSheets}
              disabled={saving}
              className="p-2.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl transition-all cursor-pointer shadow-xs active:scale-95"
              title="กดเพื่อบันทึกคะแนนซ้ำอีกครั้ง"
            >
              <RefreshCw className={`w-4 h-4 ${saving ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* GS Code view container */}
        <div className="bg-blue-950 rounded-2xl p-5 border border-white/10 relative">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
            <span className="text-xs font-bold text-blue-300 flex items-center gap-2 font-mono">
              <FileCode className="w-4 h-4 text-cyan-400" />
              GOOGLE_APPS_SCRIPT.GS
            </span>
            <button
              onClick={copyAppsScript}
              className="px-3 py-1.5 bg-white/10 text-white hover:bg-white/20 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              {copiedGS ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedGS ? "คัดลอกสำเร็จ" : "คัดลอกโค้ด GS"}
            </button>
          </div>
          <p className="text-blue-300 text-xs leading-relaxed mb-4">
            อาจารย์หรือแอดมินสามารถคัดลอกสคริปต์นี้ ไปวางใน <strong>Google Sheets (Apps Script)</strong> ของท่านเพื่อเป็น Backend รองรับการจัดเก็บบันทึกข้อมูลคะแนนนักเรียนจากหน้านี้ได้ทันที!
          </p>
          <pre className="text-[11px] font-mono text-emerald-400 overflow-x-auto leading-relaxed max-h-52 p-2 rounded custom-scrollbar">
            <code>{googleAppsScriptCode}</code>
          </pre>
        </div>
      </motion.div>

    </div>
  );
}
