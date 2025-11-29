
import { Character, DayConfig } from './types';

export const CHARACTERS: Record<string, Character> = {
  PIP: { name: 'Pip', role: 'Guide', avatarColor: 'bg-cyan-400', personality: 'Friendly, helpful' },
  QUILL: { name: 'Quill', role: 'Process Expert', avatarColor: 'bg-emerald-500', personality: 'Serious, structured' },
  BLOOPY: { name: 'Bloopy', role: 'Wildcard', avatarColor: 'bg-purple-500', personality: 'Chaotic, fun' },
};

export const DAYS_DATA: DayConfig[] = [
  { day: 1, title: 'Holiday HQ Induction', type: 'interactive', description: 'Training & Role Assignment' },
  { day: 2, title: 'Bug Squash', type: 'game', description: 'Critical Alert' },
  { day: 3, title: 'Emoji Blizzard', type: 'interactive', description: 'Festive Signal Analysis' },
  { day: 4, title: 'Artifact #001', type: 'content', description: 'The Golden Floppy' },
  { day: 5, title: 'Belinda\'s Challenge', type: 'game', description: 'Process Quiz' },
  { day: 6, title: 'Phish-mas', type: 'interactive', description: 'Security Check' },
  { day: 7, title: 'Snowball Dodge', type: 'game', description: 'Reflex Challenge' },
  { day: 8, title: 'Ticket Master', type: 'game', description: 'Guess the Volume' },
  { day: 9, title: 'Productivity Pause', type: 'game', description: 'Doom Scroll' },
  { day: 10, title: 'Server Ping Pong', type: 'game', description: 'Network Latency Test' },
  { day: 11, title: 'System Defrag', type: 'game', description: 'Memory Optimization' },
  { day: 12, title: 'Server Sequence', type: 'game', description: 'Pattern Recognition' },
  { day: 13, title: 'Firewall Defense', type: 'game', description: 'Arcade Defender' },
  { day: 14, title: 'SantaBot Interrogation', type: 'interactive', description: 'Turing Test' },
  { day: 15, title: 'Recycle Rush', type: 'game', description: 'Sort the Stream' },
  { day: 16, title: 'The Archives', type: 'game', description: 'Records Management Quiz' },
  { day: 17, title: 'Bio-Hazard Protocol', type: 'interactive', description: 'Containment Procedure' },
  { day: 18, title: 'GIS Guesser', type: 'game', description: 'Locate the Asset' },
  { day: 19, title: 'Tech Goals 2026', type: 'interactive', description: 'Future Aspirations' },
  { day: 20, title: 'Capture It or Not?', type: 'game', description: 'ECM Challenge' },
  { day: 21, title: 'Phish Food', type: 'interactive', description: 'Link Checker' },
  { day: 22, title: 'Gen Carols', type: 'content', description: 'AI Poetry' },
  { day: 23, title: 'Phantom Prize', type: 'game', description: 'Claim Reward' },
  { day: 24, title: 'Deploy to Prod', type: 'interactive', description: 'Big Red Button' },
  { day: 25, title: 'Offline Mode', type: 'visual', description: '404 Holiday' },
];