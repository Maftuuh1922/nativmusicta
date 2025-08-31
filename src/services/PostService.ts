import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import {format} from 'date-fns';

export class PostService {
  static async getTimelinePosts(): Promise<any[]> {
    try {
      const postsSnapshot = await firestore()
        .collection('posts')
        .orderBy('createdAt', 'desc')
        .limit(20)
        .get();

      const posts = await Promise.all(
        postsSnapshot.docs.map(async (doc) => {
          const postData = doc.data();
          
          // Get user data
          const userDoc = await firestore()
            .collection('users')
            .doc(postData.userId)
            .get();
          
          const userData = userDoc.data();
          
          return {
            id: doc.id,
            ...postData,
            user: {
              displayName: userData?.displayName || 'Unknown User',
              username: userData?.username || 'unknown',
              photoURL: userData?.photoURL,
            },
            createdAt: this.formatTimestamp(postData.createdAt),
          };
        })
      );

      return posts;
    } catch (error) {
      console.error('Error fetching timeline posts:', error);
      return [];
    }
  }

  static async createPost(postData: {
    caption: string;
    imageUri?: string;
    audioUri?: string;
    audioTitle?: string;
    audioArtist?: string;
    userId: string;
  }): Promise<string> {
    try {
      const postRef = firestore().collection('posts').doc();
      
      let imageUrl = '';
      let audioUrl = '';

      // Upload image if provided
      if (postData.imageUri) {
        const imageRef = storage().ref(`posts/${postRef.id}/image.jpg`);
        await imageRef.putFile(postData.imageUri);
        imageUrl = await imageRef.getDownloadURL();
      }

      // Upload audio if provided
      if (postData.audioUri) {
        const audioRef = storage().ref(`posts/${postRef.id}/audio.mp3`);
        await audioRef.putFile(postData.audioUri);
        audioUrl = await audioRef.getDownloadURL();
      }

      await postRef.set({
        caption: postData.caption,
        imageUrl,
        audioUrl,
        audioTitle: postData.audioTitle || '',
        audioArtist: postData.audioArtist || '',
        userId: postData.userId,
        likes: 0,
        comments: 0,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });

      return postRef.id;
    } catch (error) {
      console.error('Error creating post:', error);
      throw error;
    }
  }

  static async likePost(postId: string, userId: string): Promise<void> {
    try {
      const batch = firestore().batch();
      
      const postRef = firestore().collection('posts').doc(postId);
      const likeRef = firestore().collection('likes').doc(`${postId}_${userId}`);
      
      batch.set(likeRef, {
        postId,
        userId,
        createdAt: firestore.FieldValue.serverTimestamp(),
      });
      
      batch.update(postRef, {
        likes: firestore.FieldValue.increment(1),
      });
      
      await batch.commit();
    } catch (error) {
      console.error('Error liking post:', error);
      throw error;
    }
  }

  static async unlikePost(postId: string, userId: string): Promise<void> {
    try {
      const batch = firestore().batch();
      
      const postRef = firestore().collection('posts').doc(postId);
      const likeRef = firestore().collection('likes').doc(`${postId}_${userId}`);
      
      batch.delete(likeRef);
      batch.update(postRef, {
        likes: firestore.FieldValue.increment(-1),
      });
      
      await batch.commit();
    } catch (error) {
      console.error('Error unliking post:', error);
      throw error;
    }
  }

  static async getUserPosts(userId: string): Promise<any[]> {
    try {
      const postsSnapshot = await firestore()
        .collection('posts')
        .where('userId', '==', userId)
        .orderBy('createdAt', 'desc')
        .get();

      return postsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: this.formatTimestamp(doc.data().createdAt),
      }));
    } catch (error) {
      console.error('Error fetching user posts:', error);
      return [];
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
