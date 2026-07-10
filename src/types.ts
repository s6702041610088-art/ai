export interface Student {
  name: string;
  preScore?: number;
  postScore?: number;
  completedPre: boolean;
  completedPost: boolean;
  gameScore?: number;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  answer: number; // Index of the correct option
}

export interface LessonTab {
  id: number;
  title: string;
  emoji: string;
  color: string; // Tailwind bg color class name
  accentColor: string; // Tailwind text color class name
  content: string[]; // Content paragraphs
  videoUrl?: string; // Optional iframe embed link
  exampleCode?: string; // Optional code snippet
  concepts?: { title: string; desc: string; emoji: string }[];
}

export interface LeaderboardEntry {
  name: string;
  preScore: number;
  postScore: number;
  improvement: number;
  qualityClass: string;
  timestamp: string;
}
