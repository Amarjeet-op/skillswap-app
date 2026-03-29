// Firestore Models Definition

export type Timestamp = any; // Can be replaced with Firebase Firestore Timestamp type if imported

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string | null;
  tcBalance: number;     // Integer Time Credit balance
  roles: Array<'MEMBER' | 'MODERATOR' | 'ADMIN'>;
  skillsOffered: string[]; // Array of Skill IDs
  skillsSought: string[];
  location: {
    neighborhood: string;
    city: string;
    coordinates?: { lat: number; lng: number };
  };
  reputation: {
    avgRating: number;
    sessionsCompleted: number;
  };
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Skill {
  id: string;
  providerId: string;
  category: string;
  title: string;
  description: string;
  mediaUrls: string[];
  tcPerHour: number;
  status: 'active' | 'inactive';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface SwapRequest {
  id: string;
  senderId: string;
  receiverId: string;
  skillId: string;
  skillTitle: string; // Convenience field
  message: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';
  type?: 'OFFER' | 'REQUEST';
  tcPerHour?: number;
  isDisputed?: boolean;
  disputeReason?: string;
  actualValue?: number;
  proposedDate: Timestamp;
  estimatedHours: number;
  providerMarkedDone?: boolean;
  providerReportedHours?: number;
  learnerConfirmedHours?: number;
  learnerReviewed?: boolean;
  providerReviewed?: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Session {
  id: string;
  requestId: string;
  providerId: string;
  consumerId: string;
  skillId: string;
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  scheduledDate: Timestamp;
  actualHours?: number;
  assetsUrls: string[];
  locationStr: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Transaction {
  id: string;
  sessionId: string;
  payerId: string;
  payeeId: string;
  amountTc: number;
  description: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  createdAt: Timestamp;
}

export interface Feedback {
  id: string;
  sessionId: string;
  reviewerId: string;
  revieweeId: string;
  rating: number; // 1 to 5
  comment: string;
  createdAt: Timestamp;
}

export interface Dispute {
  id: string;
  sessionId: string;
  reporterId: string;
  againstId: string;
  reason: string;
  explanation: string;
  refundRequested: number;
  evidenceUrls: string[];
  status: 'OPEN' | 'RESOLVED' | 'DISMISSED';
  resolution?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
