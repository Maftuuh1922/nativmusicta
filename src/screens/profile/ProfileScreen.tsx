import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  FlatList,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import FastImage from 'react-native-fast-image';
import {useAuth} from '../../contexts/AuthContext';
import {colors} from '../../constants/colors';
import {dimensions} from '../../constants/dimensions';
import {PostService} from '../../services/PostService';
import PostCard from '../../components/PostCard';

const ProfileScreen: React.FC = () => {
  const {user, userProfile, signOut} = useAuth();
  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'posts' | 'liked'>('posts');

  useEffect(() => {
    loadUserPosts();
  }, []);

  const loadUserPosts = async () => {
    if (!user) return;
    
    try {
      const posts = await PostService.getUserPosts(user.uid);
      setUserPosts(posts);
    } catch (error) {
      console.error('Error loading user posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadUserPosts();
    setRefreshing(false);
  };

  const handleEditProfile = () => {
    // Navigate to edit profile screen
  };

  const handleSettings = () => {
    // Navigate to settings screen
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const renderPost = ({item}: {item: any}) => (
    <PostCard post={item} />
  );

  const ProfileHeader = () => (
    <View style={styles.profileHeader}>
      {/* Profile Image and Stats */}
      <View style={styles.profileImageSection}>
        {userProfile?.photoURL ? (
          <FastImage
            source={{uri: userProfile.photoURL}}
            style={styles.profileImage}
          />
        ) : (
          <View style={styles.profileImagePlaceholder}>
            <Icon name="person" size={40} color={colors.textSecondary} />
          </View>
        )}
        
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{userPosts.length}</Text>
            <Text style={styles.statLabel}>Posts</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Following</Text>
          </View>
        </View>
      </View>

      {/* Profile Info */}
      <View style={styles.profileInfo}>
        <Text style={styles.displayName}>
          {userProfile?.displayName || user?.displayName || 'Unknown User'}
        </Text>
        <Text style={styles.username}>
          @{userProfile?.username || 'username'}
        </Text>
        {userProfile?.bio && (
          <Text style={styles.bio}>{userProfile.bio}</Text>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
          <Text style={styles.editButtonText}>Edit Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.settingsButton} onPress={handleSettings}>
          <Icon name="settings-outline" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'posts' && styles.activeTab]}
          onPress={() => setActiveTab('posts')}>
          <Icon
            name="grid-outline"
            size={20}
            color={activeTab === 'posts' ? colors.textPrimary : colors.textSecondary}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'liked' && styles.activeTab]}
          onPress={() => setActiveTab('liked')}>
          <Icon
            name="heart-outline"
            size={20}
            color={activeTab === 'liked' ? colors.textPrimary : colors.textSecondary}
          />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {userProfile?.username || 'Profile'}
        </Text>
        <TouchableOpacity onPress={handleSignOut}>
          <Icon name="log-out-outline" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={activeTab === 'posts' ? userPosts : []}
        renderItem={renderPost}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={ProfileHeader}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Loading posts...</Text>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Icon
                name={activeTab === 'posts' ? 'musical-notes-outline' : 'heart-outline'}
                size={64}
                color={colors.textTertiary}
              />
              <Text style={styles.emptyTitle}>
                {activeTab === 'posts' ? 'No posts yet' : 'No liked posts'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {activeTab === 'posts'
                  ? 'Share your first music moment!'
                  : 'Posts you like will appear here'}
              </Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primaryBackground,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: dimensions.defaultPadding,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.borderColor,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  profileHeader: {
    paddingHorizontal: dimensions.defaultPadding,
    paddingVertical: 20,
  },
  profileImageSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  profileImage: {
    width: dimensions.avatarSizeLarge,
    height: dimensions.avatarSizeLarge,
    borderRadius: dimensions.avatarSizeLarge / 2,
  },
  profileImagePlaceholder: {
    width: dimensions.avatarSizeLarge,
    height: dimensions.avatarSizeLarge,
    borderRadius: dimensions.avatarSizeLarge / 2,
    backgroundColor: colors.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginLeft: 32,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  statLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  profileInfo: {
    marginBottom: 16,
  },
  displayName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  username: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  bio: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 18,
  },
  actionButtons: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  editButton: {
    flex: 1,
    backgroundColor: colors.cardBackground,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: dimensions.borderRadius,
    alignItems: 'center',
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.borderColor,
  },
  editButtonText: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  settingsButton: {
    backgroundColor: colors.cardBackground,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: dimensions.borderRadius,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderColor,
  },
  tabsContainer: {
    flexDirection: 'row',
    borderTopWidth: 0.5,
    borderTopColor: colors.borderColor,
    paddingTop: 16,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  activeTab: {
    borderBottomWidth: 1,
    borderBottomColor: colors.primary,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
});

export default ProfileScreen;
