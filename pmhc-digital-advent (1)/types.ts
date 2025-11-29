
export interface DayConfig {
  day: number;
  title: string;
  type: 'game' | 'content' | 'visual' | 'interactive';
  description: string;
}

export interface Character {
  name: string;
  role: string;
  avatarColor: string;
  personality: string;
}

export enum AppState {
  IDLE = 'IDLE',
  ACTIVE = 'ACTIVE'
}

export interface GlobalState {
  openedDoors: number[];
  snowMode: 'normal' | 'blizzard' | 'heatwave' | 'none';
  win95Mode: boolean;
  isAdmin: boolean;
}

export interface LeaderboardEntry {
  initials: string;
  score: number; // Time left (Day 3) or Score (Day 20)
  date: string;
  rank?: number; // Added for backend leaderboard display
}

export interface Day1Completion {
    name: string;
    role: string;
    completedAt: string;
    slimeFilled: boolean;
}
