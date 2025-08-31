import firestore from '@react-native-firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

export class SearchService {
  private static RECENT_SEARCHES_KEY = 'recent_searches';

  static async search(query: string): Promise<any[]> {
    try {
      const results: any[] = [];

      // Search users
      const usersSnapshot = await firestore()
        .collection('users')
        .where('displayName', '>=', query)
        .where('displayName', '<=', query + '\uf8ff')
        .limit(10)
        .get();

      const userResults = usersSnapshot.docs.map(doc => ({
        id: doc.id,
        type: 'user',
        ...doc.data(),
      }));

      // Search by username
      const usernameSnapshot = await firestore()
        .collection('users')
        .where('username', '>=', query.toLowerCase())
        .where('username', '<=', query.toLowerCase() + '\uf8ff')
        .limit(10)
        .get();

      const usernameResults = usernameSnapshot.docs.map(doc => ({
        id: doc.id,
        type: 'user',
        ...doc.data(),
      }));

      // Combine and deduplicate results
      const allUsers = [...userResults, ...usernameResults];
      const uniqueUsers = allUsers.filter((user, index, self) => 
        index === self.findIndex(u => u.id === user.id)
      );

      results.push(...uniqueUsers);

      return results;
    } catch (error) {
      console.error('Search error:', error);
      return [];
    }
  }

  static async getRecentSearches(): Promise<string[]> {
    try {
      const recent = await AsyncStorage.getItem(this.RECENT_SEARCHES_KEY);
      return recent ? JSON.parse(recent) : [];
    } catch (error) {
      console.error('Error getting recent searches:', error);
      return [];
    }
  }

  static async addToRecentSearches(query: string): Promise<void> {
    try {
      const recent = await this.getRecentSearches();
      const updated = [query, ...recent.filter(q => q !== query)].slice(0, 10);
      await AsyncStorage.setItem(this.RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error adding to recent searches:', error);
    }
  }

  static async getTrendingTags(): Promise<string[]> {
    try {
      // Mock trending tags - in real app, this would come from analytics
      return [
        'music',
        'newrelease',
        'cover',
        'original',
        'acoustic',
        'electronic',
        'hiphop',
        'rock',
        'pop',
        'indie',
      ];
    } catch (error) {
      console.error('Error getting trending tags:', error);
      return [];
    }
  }

  static async searchPosts(query: string): Promise<any[]> {
    try {
      const postsSnapshot = await firestore()
        .collection('posts')
        .where('caption', '>=', query)
        .where('caption', '<=', query + '\uf8ff')
        .limit(20)
        .get();

      return postsSnapshot.docs.map(doc => ({
        id: doc.id,
        type: 'post',
        ...doc.data(),
      }));
    } catch (error) {
      console.error('Error searching posts:', error);
      return [];
    }
  }
}
