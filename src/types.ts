export type TrackId = "javascript" | "python" | "html_css";

export type ExerciseType = "multiple_choice" | "drag_arrange" | "fill_blank" | "output";

export interface Exercise {
  id: string;
  type: ExerciseType;
  title: string;
  question: string;
  // Code snippet shown to the user (can have placeholders like ___ for fill_blank)
  codeSnippet?: string;
  // Options for multiple choice (Portuguese)
  options?: string[];
  // Parts to arrange for drag_arrange
  dragParts?: string[];
  // Correct answer index, text, or arranged order
  correctAnswer: string; // For output or fill_blank or index (as string) or sorted items comma separated
  explanation: string;
  points: number;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  exercises: Exercise[];
}

export interface TrackModule {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface Track {
  id: TrackId;
  name: string;
  icon: string; // Lucide icon identifier
  color: string; // CSS color theme (e.g., from-amber-500 to-yellow-600)
  accentColor: string; // Tailwind bg color (e.g. bg-amber-500)
  textColor: string; // Tailwind text color
  description: string;
  modules: TrackModule[];
}

export interface UserProgress {
  currentTrack: TrackId;
  xp: number;
  streak: number;
  hearts: number; // Max 5
  lastActiveDate: string | null; // For streak tracking
  unlockedModuleIds: string[]; // Track completed module ids
  completedLessonIds: string[]; // Track completed lesson ids
  achievements: string[]; // List of unlocked achievement ids
  practiceCount: number; // Practicing to recover hearts
  chosenTrackOnly?: boolean;
  knowledgeLevel?: "beginner" | "intermediate" | "advanced";
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpNeeded: number;
  requirementsMet: (progress: UserProgress) => boolean;
}
