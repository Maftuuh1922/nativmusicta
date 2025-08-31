import firestore from '@react-native-firebase/firestore';
import {format} from 'date-fns';

export class ActivityService {
  static async getActivities(userId: string, type: 'all' | 'following'): Promise<any[]> {
    try {
      let query = firestore()
        .collection('activities')
        .where('targetUserId', '==', userId)
        .orderBy('createdAt', 'desc')
        .limit(50);

      if (type === 'following') {
        // Get user's following list first
        const followingDoc = await firestore()
          .collection('following')
          .doc(userId)
          .get();
        
        const followingData = followingDoc.data();
        const followingList = followingData?.users || [];
        
        if (followingList.length > 0) {
          query = query.where('userId', 'in', followingList);
        } else {
          return [];
        }
      }

      const activitiesSnapshot = await query.get();

      const activities = await Promise.all(
        activitiesSnapshot.docs.map(async (doc) => {
          const activityData = doc.data();
          
          // Get user data
          const userDoc = await firestore()
            .collection('users')
            .doc(activityData.userId)
            .get();
          
          const userData = userDoc.data();
          
          // Get post data if applicable
          let postData = null;
          if (activityData.postId) {
            const postDoc = await firestore()
              .collection('posts')
              .doc(activityData.postId)
              .get();
            postData = postDoc.data();
          }
          
          return {
            id: doc.id,
            ...activityData,
            user: {
              id: activityData.userId,
              displayName: userData?.displayName || 'Unknown User',
              username: userData?.username || 'unknown',
              photoURL: userData?.photoURL,
            },
            post: postData,
            createdAt: this.formatTimestamp(activityData.createdAt),
          };
        })
      );

      return activities;
    } catch (error) {
      console.error('Error fetching activities:', error);
      return [];
    }
  }

  static async createActivity(data: {
    type: 'like' | 'comment' | 'follow' | 'mention';
    userId: string;
    targetUserId: string;
    postId?: string;
    commentId?: string;
  }): Promise<void> {
    try {
      // Don't create activity for self-actions
      if (data.userId === data.targetUserId) return;

      const activityRef = firestore().collection('activities').doc();
      
      await activityRef.set({
        ...data,
        createdAt: firestore.FieldValue.serverTimestamp(),
      });
    } catch (error) {
      console.error('Error creating activity:', error);
      throw error;
    }
  }

  static async markAsRead(activityIds: string[]): Promise<void> {
    try {
      const batch = firestore().batch();
      
      activityIds.forEach(id => {
        const activityRef = firestore().collection('activities').doc(id);
        batch.update(activityRef, {
          isRead: true,
          readAt: firestore.FieldValue.serverTimestamp(),
        });
      });
      
      await batch.commit();
    } catch (error) {
      console.error('Error marking activities as read:', error);
      throw error;
    }
  }

  static async getUnreadCount(userId: string): Promise<number> {
    try {
      const unreadSnapshot = await firestore()
        .collection('activities')
        .where('targetUserId', '==', userId)
        .where('isRead', '==', false)
        .get();

      return unreadSnapshot.size;
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  }

  private static formatTimestamp(timestamp: any): string {
    if (!timestamp) return '';
    
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      const now = new Date();
      const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
      
      if (diffInHours < 1) {
        return `${Math.floor(diffInHours * 60)}m`;
      } else if (diffInHours < 24) {
        return `${Math.floor(diffInHours)}h`;
      } else if (diffInHours < 168) {
        return `${Math.floor(diffInHours / 24)}d`;
      } else {
        return format(date, 'MMM d');
      }
    } catch (error) {
      return '';
    }
  }
}
