import { Home, User, Repeat, MessageSquare, Award, Settings } from 'lucide-react';

export const navLinks = [
  { name: 'Marketplace', path: '/dashboard/marketplace', icon: Home },
  { name: 'My Profile', path: '/dashboard/profile', icon: User },
  { name: 'My Swaps', path: '/dashboard/swaps', icon: Repeat },
  { name: 'Messages', path: '/dashboard/messages', icon: MessageSquare },
  { name: 'Leaderboard', path: '/dashboard/leaderboard', icon: Award },
  { name: 'Settings', path: '/dashboard/settings', icon: Settings },
];
