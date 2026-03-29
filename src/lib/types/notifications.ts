import { Timestamp } from 'firebase/firestore';

export type NotificationType = 
  | 'SWAP_REQUESTED' 
  | 'SWAP_ACCEPTED' 
  | 'SWAP_REJECTED' 
  | 'SWAP_COMPLETED' 
  | 'SWAP_CANCELLED'
  | 'SWAP_UPDATE'
  | 'REVIEW_RECEIVED'
  | 'CREDIT_RECEIVED'
  | 'DISPUTE_OPENED'
  | 'DISPUTE_RESOLVED'
  | 'SYSTEM_ALERT';

export interface Notification {
  id: string;
  userId: string; // Recipient
  type: NotificationType;
  title: string;
  message: string;
  link?: string; // e.g., /dashboard/swaps or /dashboard/messages
  isRead: boolean;
  createdAt: Timestamp;
}
