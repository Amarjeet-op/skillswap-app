import { db, auth } from '@/lib/firebase';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  doc, 
  updateDoc, 
  serverTimestamp,
  QuerySnapshot,
  DocumentData,
  deleteDoc,
  limit
} from 'firebase/firestore';
import { Notification, NotificationType } from '@/lib/types/notifications';

/**
 * Add a new notification for a specific user
 */
export const addNotification = async (
  userId: string, 
  type: NotificationType, 
  title: string, 
  message: string, 
  link?: string
) => {
  try {
    await addDoc(collection(db, 'notifications'), {
      userId,
      type,
      title,
      message,
      link: link || '',
      isRead: false,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    console.error("Error adding notification:", error);
  }
};

/**
 * Subscribe to real-time notifications for a user
 */
export const subscribeToNotifications = (
  userId: string, 
  callback: (notifications: Notification[]) => void
) => {
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(20)
  );

  console.log("Subscribing to notifications for user:", userId);
  console.log("Current Auth State:", auth.currentUser?.uid);
  console.log("Firestore Instance Info:", db.app.name, db.type);

  if (!userId) {
    console.warn("subscribeToNotifications called without userId");
    return () => {};
  }

  return onSnapshot(q, 
    (snapshot: QuerySnapshot<DocumentData>) => {
      const notifications = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Notification[];
      callback(notifications);
    },
    (error) => {
      console.error(`Firestore Error [userId: ${userId}]:`, error.code, error.message);
    }
  );
};

/**
 * Mark a specific notification as read
 */
export const markNotificationAsRead = async (notificationId: string) => {
  try {
    const docRef = doc(db, 'notifications', notificationId);
    await updateDoc(docRef, { isRead: true });
  } catch (error) {
    console.error("Error marking notification as read:", error);
  }
};

/**
 * Delete a notification
 */
export const deleteNotification = async (notificationId: string) => {
  try {
    await deleteDoc(doc(db, 'notifications', notificationId));
  } catch (error) {
    console.error("Error deleting notification:", error);
  }
};
