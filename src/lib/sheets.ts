import { LeaderboardEntry } from "../types";

const SHEETS_API_URL = "https://script.google.com/macros/s/AKfycbxy_P_-hgklIOjVgPZnUQgfhnasXHf-Rp47mLiQuIpSBDTztNl1pymWAKMEOnZ2voEj/exec";

// Local storage backup leaderboard
const STORAGE_KEY = "nosql_lesson_leaderboard";

const DEFAULT_LEADERBOARD: LeaderboardEntry[] = [
  { name: "นภัสวรรณ รักษ์ดี", preScore: 3, postScore: 10, improvement: 7, qualityClass: "ดีเยี่ยม (พัฒนาการสูงมาก)", timestamp: "2026-07-09 14:20:05" },
  { name: "อภิชาติ เลิศปัญญา", preScore: 4, postScore: 9, improvement: 5, qualityClass: "ดีมาก (พัฒนาการดี)", timestamp: "2026-07-09 15:10:30" },
  { name: "กิตติพงษ์ แก้วมณี", preScore: 2, postScore: 9, improvement: 7, qualityClass: "ดีเยี่ยม (พัฒนาการสูงมาก)", timestamp: "2026-07-09 16:05:12" },
  { name: "สุชาดา สมบูรณ์", preScore: 5, postScore: 8, improvement: 3, qualityClass: "ดี (พัฒนาการพอใช้)", timestamp: "2026-07-09 17:40:00" },
  { name: "พงศธร ขยันเรียน", preScore: 3, postScore: 8, improvement: 5, qualityClass: "ดีมาก (พัฒนาการดี)", timestamp: "2026-07-09 18:11:45" }
];

export function getLocalLeaderboard(): LeaderboardEntry[] {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_LEADERBOARD));
    return DEFAULT_LEADERBOARD;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return DEFAULT_LEADERBOARD;
  }
}

export function saveLocalLeaderboard(entry: LeaderboardEntry) {
  const current = getLocalLeaderboard();
  // Check if student already exists and update, or add new
  const index = current.findIndex(e => e.name.trim() === entry.name.trim());
  if (index !== -1) {
    if (entry.postScore > current[index].postScore) {
      current[index] = entry;
    }
  } else {
    current.push(entry);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
}

// Function to fetch leaderboard from Google Sheets
export async function fetchSheetsLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000); // 6s timeout

    // We fetch from our robust backend proxy instead of direct script URL to bypass CORS and sandboxing issues
    const response = await fetch("/api/sheets?action=get", {
      method: "GET",
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        return data.map((item: any) => ({
          name: item.name || "ไม่ประสงค์ออกนาม",
          preScore: Number(item.preScore) || 0,
          postScore: Number(item.postScore) || 0,
          improvement: Number(item.improvement) || 0,
          qualityClass: item.qualityClass || "ผ่านการประเมิน",
          timestamp: item.timestamp || new Date().toLocaleString("th-TH")
        }));
      }
    }
    return getLocalLeaderboard();
  } catch (error) {
    console.warn("Google Sheets fetch failed, using local storage backup:", error);
    return getLocalLeaderboard();
  }
}

// Function to save student score to Google Sheets
export async function saveToGoogleSheets(
  name: string,
  preScore: number,
  postScore: number,
  improvement: number,
  qualityClass: string
): Promise<boolean> {
  const timestamp = new Date().toLocaleString("th-TH");
  
  // Save locally first for robust performance
  const localEntry: LeaderboardEntry = {
    name,
    preScore,
    postScore,
    improvement,
    qualityClass,
    timestamp
  };
  saveLocalLeaderboard(localEntry);

  try {
    const payload = {
      name,
      preScore,
      postScore,
      improvement,
      qualityClass,
      timestamp
    };

    // We fetch from our robust backend proxy instead of direct script URL to bypass CORS and sandboxing issues
    const response = await fetch("/api/sheets", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      const resData = await response.json();
      console.log("Successfully saved to Google Sheets via proxy:", resData);
      return true;
    }
    
    console.error("Backend proxy returned error response:", response.status);
    return false;
  } catch (error) {
    console.error("Failed to send to Google Sheets via proxy:", error);
    return false;
  }
}
