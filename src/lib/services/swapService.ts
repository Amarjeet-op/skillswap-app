import { db, rtdb } from '@/lib/firebase';
import { 
  doc, 
  getDoc, 
  updateDoc, 
  serverTimestamp, 
  collection, 
  addDoc,
  query,
  where,
  getDocs,
  runTransaction,
  arrayUnion
} from 'firebase/firestore';
import { ref, push, set, remove, serverTimestamp as rtdbTimestamp } from 'firebase/database';

import { addNotification } from './notificationService';

export const acceptSwap = async (swapId: string, chatId: string) => {
  const swapRef = doc(db, 'swapRequests', swapId);
  const swapSnap = await getDoc(swapRef);
  
  await updateDoc(swapRef, {
    status: 'ACCEPTED',
    updatedAt: serverTimestamp()
  });

  if (swapSnap.exists()) {
    const data = swapSnap.data();
    // Notify the learner (sender)
    await addNotification(
      data.senderId,
      'SWAP_ACCEPTED',
      'Swap Accepted!',
      `Your request for "${data.skillTitle}" has been accepted. You can now chat!`,
      '/dashboard/messages'
    );
  }
};

export const clearChat = async (chatId: string) => {
  try {
    const chatRef = ref(rtdb, `direct_chats/${chatId}`);
    await remove(chatRef);
    console.log(`Chat ${chatId} cleared successfully.`);
  } catch (error) {
    console.error("Error clearing chat:", error);
  }
};

/**
 * Teacher (Receiver) marks teaching as finished and reports actual hours
 */
export const markDoneTeaching = async (swapId: string, chatId: string, hours: number) => {
  const swapRef = doc(db, 'swapRequests', swapId);
  const swapSnap = await getDoc(swapRef);

  await updateDoc(swapRef, {
    providerMarkedDone: true,
    providerReportedHours: hours,
    updatedAt: serverTimestamp()
  });

  if (swapSnap.exists()) {
    const data = swapSnap.data();
    // Notify the learner (sender)
    await addNotification(
      data.senderId,
      'SWAP_UPDATE',
      'Session Marked Done',
      `The teacher marked "${data.skillTitle}" as finished and reported ${hours} hours. Please confirm.`,
      '/dashboard/swaps'
    );
  }
};

/**
 * Learner (Sender) confirms the teacher's reported hours
 */
export const confirmLearnedHours = async (swapId: string, chatId: string) => {
  const swapRef = doc(db, 'swapRequests', swapId);
  const swapSnap = await getDoc(swapRef);
  
  if (!swapSnap.exists()) throw new Error("Swap not found");
  const swapData = swapSnap.data();
  const reportedHours = swapData.providerReportedHours || 0;

  if (!reportedHours) throw new Error("No hours reported by teacher yet.");

  // 1. Update confirmation
  await updateDoc(swapRef, {
    learnerConfirmedHours: reportedHours,
    updatedAt: serverTimestamp()
  });

  // 2. Notify Teacher (receiver)
  await addNotification(
    swapData.receiverId,
    'SWAP_COMPLETED',
    'Session Confirmed',
    `The learner confirmed ${reportedHours} hours for "${swapData.skillTitle}". Credits are being transferred.`,
    '/dashboard/swaps'
  );

  // 3. Process transfer automatically
  await processCreditTransfer(swapId, chatId, reportedHours);
};

/**
 * Learner (Sender) rejects the teacher's reported hours
 */
export const rejectLearnedHours = async (swapId: string, chatId: string) => {
  const swapRef = doc(db, 'swapRequests', swapId);
  const swapSnap = await getDoc(swapRef);

  if (!swapSnap.exists()) throw new Error("Swap not found");
  const data = swapSnap.data();

  await updateDoc(swapRef, {
    providerMarkedDone: false,
    providerReportedHours: 0,
    updatedAt: serverTimestamp()
  });

  // Notify the Teacher (receiver)
  await addNotification(
    data.receiverId,
    'SWAP_UPDATE',
    'Hours Declined',
    `The learner declined your reported hours for "${data.skillTitle}". Please discuss and re-submit.`,
    '/dashboard/swaps'
  );
};

/**
 * Atomic transaction to transfer credits and complete the swap
 */
const processCreditTransfer = async (swapId: string, chatId: string, hours: number) => {
  console.log(`Starting credit transfer for swap ${swapId}, hours: ${hours}`);
  try {
    const swapRef = doc(db, 'swapRequests', swapId);
    
    await runTransaction(db, async (transaction) => {
      const swapDoc = await transaction.get(swapRef);
      if (!swapDoc.exists()) throw "Swap document does not exist!";

      const swapData = swapDoc.data();
      const skillRef = doc(db, 'skills', swapData.skillId);
      const skillDoc = await transaction.get(skillRef);
      
      let tcRate = 1; // Default
      if (skillDoc.exists()) {
        tcRate = skillDoc.data().tcPerHour || 1;
      } else {
        console.warn(`Skill ${swapData.skillId} not found, defaulting to 1 TC/hr`);
      }

      const totalAmount = hours * tcRate;
      console.log(`Rate: ${tcRate}, Total to transfer: ${totalAmount}`);

      const learnerRef = doc(db, 'users', swapData.senderId);
      const teacherRef = doc(db, 'users', swapData.receiverId);

      const learnerDoc = await transaction.get(learnerRef);
      const teacherDoc = await transaction.get(teacherRef);

      if (!learnerDoc.exists() || !teacherDoc.exists()) throw "User documents missing!";

      const learnerBalance = learnerDoc.data().tcBalance || 0;
      const teacherBalance = teacherDoc.data().tcBalance || 0;

      if (learnerBalance < totalAmount) {
        throw `Insufficient credits! Learner has ${learnerBalance} TC, needs ${totalAmount} TC.`;
      }

      // Update Balances
      transaction.update(learnerRef, { 
        tcBalance: learnerBalance - totalAmount,
        updatedAt: serverTimestamp()
      });
      transaction.update(teacherRef, { 
        tcBalance: teacherBalance + totalAmount,
        updatedAt: serverTimestamp()
      });

      // Update Swap Status
      transaction.update(swapRef, { 
        status: 'COMPLETED',
        updatedAt: serverTimestamp()
      });
    });

    console.log("Transaction successful. Clearing chat...");
    // Clear chat logs post-completion as requested
    // This only clears direct_chats/ which are P2P. support chats are in admin_chats/
    await clearChat(chatId);

    // Notify Teacher of success
    const finalSnap = await getDoc(doc(db, 'swapRequests', swapId));
    if (finalSnap.exists()) {
      const data = finalSnap.data();
      await addNotification(
        data.receiverId,
        'CREDIT_RECEIVED',
        'Credits Transferred!',
        `You received credits for teaching "${data.skillTitle}".`,
        '/dashboard/swaps'
      );
    }

  } catch (error) {
    console.error("Transaction failed: ", error);
    throw error;
  }
};

export const submitReview = async (swapId: string, reviewerId: string, targetId: string, role: 'teacher' | 'learner', rating: number, comment: string) => {
  // 1. Create Review document
  await addDoc(collection(db, 'reviews'), {
    swapId,
    reviewerId,
    targetId,
    role, // Who is being reviewed
    rating,
    comment,
    createdAt: serverTimestamp()
  });

  // Notify target user
  await addNotification(
    targetId,
    'REVIEW_RECEIVED',
    'New Review!',
    `You received a ${rating}-star review for a recent swap.`,
    '/dashboard/profile'
  );

  // 2. Update Swap Request status
  const swapRef = doc(db, 'swapRequests', swapId);
  const updateData: any = { updatedAt: serverTimestamp() };
  if (role === 'teacher') updateData.providerReviewed = true;
  else updateData.learnerReviewed = true;
  await updateDoc(swapRef, updateData);

  // 3. Recalculate Target Reputation
  const userRef = doc(db, 'users', targetId);
  const userDoc = await getDoc(userRef);
  
  if (userDoc.exists()) {
    const data = userDoc.data();
    const oldAvg = data.reputation?.avgRating || 0;
    const oldSessions = data.reputation?.sessionsCompleted || 0;
    
    const newSessions = oldSessions + 1;
    const newAvg = ((oldAvg * oldSessions) + rating) / newSessions;

    await updateDoc(userRef, {
      'reputation.avgRating': newAvg,
      'reputation.sessionsCompleted': newSessions,
      updatedAt: serverTimestamp()
    });
  }
};

/**
 * Hides a conversation for a specific user by adding their ID to a hiddenBy array
 */
export const hideConversation = async (swapId: string, userId: string) => {
  const swapRef = doc(db, 'swapRequests', swapId);
  await updateDoc(swapRef, {
    hiddenBy: arrayUnion(userId)
  });
};
/**
 * Submits a dispute against a swap session
 */
export const submitDispute = async (
  swapId: string, 
  reporterId: string, 
  againstId: string, 
  reason: string, 
  explanation: string,
  refundRequested: number
) => {
  // 1. Create Dispute
  await addDoc(collection(db, 'disputes'), {
    sessionId: swapId,
    reporterId,
    againstId,
    reason,
    explanation,
    refundRequested,
    status: 'OPEN',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });

  // 2. Mark Swap as Disputed
  const swapRef = doc(db, 'swapRequests', swapId);
  await updateDoc(swapRef, {
    isDisputed: true,
    disputeReason: reason,
    updatedAt: serverTimestamp()
  });

  // 3. Notify the other user
  await addNotification(
    againstId,
    'DISPUTE_OPENED',
    'Dispute Opened',
    `A dispute has been opened for your session of "${reason}". An admin will review shortly.`,
    '/dashboard/swaps'
  );
};
