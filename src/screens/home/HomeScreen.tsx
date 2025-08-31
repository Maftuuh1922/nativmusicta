import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import FastImage from 'react-native-fast-image';
import {useAuth} from '../../contexts/AuthContext';
import {usePlayer} from '../../contexts/PlayerContext';
import {colors} from '../../constants/colors';
import {dimensions} from '../../constants/dimensions';
import PostCard from '../../components/PostCard';
import {PostService} from '../../services/PostService';

const HomeScreen: React.FC = () => {
  const {user} = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      const timelinePosts = await PostService.getTimelinePosts();
      setPosts(timelinePosts);
    } catch (error) {
      console.error('Error loading posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPosts();
    setRefreshing(false);
  };

  const handleChatPress = () => {
    // Navigate to chat screen
  };

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [1, 0.8],
    extrapolate: 'clamp',
  });

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.header, {opacity: headerOpacity}]}>
        <Text style={styles.logo}>MUSCTA</Text>
        <TouchableOpacity onPress={handleChatPress} style={styles.chatButton}>
          <Icon name="chatbubble-outline" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
      </Animated.View>

      <Animated.ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {y: scrollY}}}],
          {useNativeDriver: false}
        )}
        scrollEventThrottle={16}>
        
        {/* Stories Section */}
        <View style={styles.storiesContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.storyItem}>
              <View style={styles.addStoryButton}>
                <Icon name="add" size={24} color={colors.textPrimary} />
              </View>
              <Text style={styles.storyText}>Your Story</Text>
            </View>
            
            {/* Mock stories */}
            {[1, 2, 3, 4, 5].map((item) => (
              <View key={item} style={styles.storyItem}>
                <View style={styles.storyAvatar}>
                  <FastImage
                    source={{uri: `https://picsum.photos/60/60?random=${item}`}}
                    style={styles.storyImage}
                  />
                </View>
                <Text style={styles.storyText}>User {item}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Posts Feed */}
        <View style={styles.postsContainer}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading posts...</Text>
            </View>
          ) : posts.length > 0 ? (
            posts.map((post, index) => (
              <PostCard key={post.id || index} post={post} />
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Icon name="musical-notes-outline" size={64} color={colors.textTertiary} />
              <Text style={styles.emptyTitle}>No posts yet</Text>
              <Text style={styles.emptySubtitle}>
                Follow some users or create your first post!
              </Text>
            </View>
          )}
        </View>
      </Animated.ScrollView>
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
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.borderColor,
  },
  logo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  chatButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  storiesContainer: {
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.borderColor,
  },
  storyItem: {
    alignItems: 'center',
    marginHorizontal: 8,
    width: 70,
  },
  addStoryButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.cardBackground,
    borderWidth: 2,
    borderColor: colors.borderColor,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  storyAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: colors.primary,
    padding: 2,
    marginBottom: 4,
  },
  storyImage: {
    width: '100%',
    height: '100%',
    borderRadius: 26,
  },
  storyText: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  postsContainer: {
    paddingBottom: 100,
  },
  loadingContainer: {
    padding: 32,
    alignItems: 'center',
  },
  loadingText: {
    color: colors.textSecondary,
    fontSize: 16,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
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
});

export default HomeScreen;
