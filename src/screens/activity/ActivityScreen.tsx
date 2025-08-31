import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import FastImage from 'react-native-fast-image';
import {useAuth} from '../../contexts/AuthContext';
import {colors} from '../../constants/colors';
import {dimensions} from '../../constants/dimensions';
import {ActivityService} from '../../services/ActivityService';

const ActivityScreen: React.FC = () => {
  const {user} = useAuth();
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'following'>('all');

  useEffect(() => {
    loadActivities();
  }, [activeTab]);

  const loadActivities = async () => {
    if (!user) return;
    
    try {
      const data = await ActivityService.getActivities(user.uid, activeTab);
      setActivities(data);
    } catch (error) {
      console.error('Error loading activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadActivities();
    setRefreshing(false);
  };

  const renderActivity = ({item}: {item: any}) => {
    const getActivityIcon = () => {
      switch (item.type) {
        case 'like':
          return 'heart';
        case 'comment':
          return 'chatbubble';
        case 'follow':
          return 'person-add';
        case 'mention':
          return 'at';
        default:
          return 'notifications';
      }
    };

    const getActivityText = () => {
      switch (item.type) {
        case 'like':
          return 'liked your post';
        case 'comment':
          return 'commented on your post';
        case 'follow':
          return 'started following you';
        case 'mention':
          return 'mentioned you in a post';
        default:
          return 'interacted with your content';
      }
    };

    return (
      <TouchableOpacity style={styles.activityItem}>
        <FastImage
          source={{uri: item.user.photoURL || `https://picsum.photos/40/40?random=${item.user.id}`}}
          style={styles.activityAvatar}
        />
        
        <View style={styles.activityContent}>
          <View style={styles.activityHeader}>
            <Text style={styles.activityText}>
              <Text style={styles.username}>{item.user.displayName}</Text>
              {' '}
              <Text style={styles.actionText}>{getActivityText()}</Text>
            </Text>
            <Text style={styles.timestamp}>{item.createdAt}</Text>
          </View>
          
          {item.post && (
            <View style={styles.postPreview}>
              {item.post.imageUrl && (
                <FastImage
                  source={{uri: item.post.imageUrl}}
                  style={styles.postThumbnail}
                />
              )}
              <Text style={styles.postCaption} numberOfLines={2}>
                {item.post.caption}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.activityIcon}>
          <Icon
            name={getActivityIcon()}
            size={16}
            color={item.type === 'like' ? colors.error : colors.primary}
          />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Activity</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'all' && styles.activeTab]}
          onPress={() => setActiveTab('all')}>
          <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'following' && styles.activeTab]}
          onPress={() => setActiveTab('following')}>
          <Text style={[styles.tabText, activeTab === 'following' && styles.activeTabText]}>
            Following
          </Text>
        </TouchableOpacity>
      </View>

      {/* Activities List */}
      <FlatList
        data={activities}
        renderItem={renderActivity}
        keyExtractor={(item) => item.id}
        style={styles.list}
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
              <Text style={styles.emptyText}>Loading activities...</Text>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Icon name="heart-outline" size={64} color={colors.textTertiary} />
              <Text style={styles.emptyTitle}>No activity yet</Text>
              <Text style={styles.emptySubtitle}>
                When people interact with your posts, you'll see it here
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
    paddingHorizontal: dimensions.defaultPadding,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.borderColor,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: dimensions.defaultPadding,
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.borderColor,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  activeTabText: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  list: {
    flex: 1,
  },
  activityItem: {
    flexDirection: 'row',
    paddingHorizontal: dimensions.defaultPadding,
    paddingVertical: 12,
    alignItems: 'flex-start',
  },
  activityAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  activityContent: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  activityHeader: {
    marginBottom: 4,
  },
  activityText: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 18,
  },
  username: {
    fontWeight: '600',
  },
  actionText: {
    color: colors.textSecondary,
  },
  timestamp: {
    fontSize: 12,
    color: colors.textTertiary,
    marginTop: 2,
  },
  postPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    padding: 8,
    backgroundColor: colors.cardBackground,
    borderRadius: dimensions.borderRadius,
  },
  postThumbnail: {
    width: 32,
    height: 32,
    borderRadius: 4,
    marginRight: 8,
  },
  postCaption: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
  },
  activityIcon: {
    marginTop: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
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
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
});

export default ActivityScreen;
