import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import FastImage from 'react-native-fast-image';
import LinearGradient from 'react-native-linear-gradient';
import {usePlayer} from '../contexts/PlayerContext';
import {colors} from '../constants/colors';
import {dimensions} from '../constants/dimensions';
import AudioWaveform from './AudioWaveform';

interface PostCardProps {
  post: {
    id: string;
    user: {
      displayName: string;
      username: string;
      photoURL?: string;
    };
    caption: string;
    imageUrl?: string;
    audioUrl?: string;
    audioTitle?: string;
    audioArtist?: string;
    likes: number;
    comments: number;
    isLiked: boolean;
    createdAt: string;
  };
}

const PostCard: React.FC<PostCardProps> = ({post}) => {
  const {playTrack, pauseTrack, currentTrack, isPlaying} = usePlayer();
  const [liked, setLiked] = useState(post.isLiked);
  const [likesCount, setLikesCount] = useState(post.likes);

  const handlePlayPause = async () => {
    if (currentTrack?.id === post.id && isPlaying) {
      await pauseTrack();
    } else {
      await playTrack({
        id: post.id,
        audioUrl: post.audioUrl,
        title: post.audioTitle || 'Untitled',
        artist: post.audioArtist || post.user.displayName,
        imageUrl: post.imageUrl,
      });
    }
  };

  const handleLike = () => {
    setLiked(!liked);
    setLikesCount(prev => liked ? prev - 1 : prev + 1);
    // TODO: Implement like API call
  };

  const handleComment = () => {
    // TODO: Navigate to comments screen
  };

  const handleShare = () => {
    // TODO: Implement share functionality
  };

  const isCurrentTrackPlaying = currentTrack?.id === post.id && isPlaying;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          {post.user.photoURL ? (
            <FastImage
              source={{uri: post.user.photoURL}}
              style={styles.avatar}
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Icon name="person" size={20} color={colors.textSecondary} />
            </View>
          )}
          <View style={styles.userDetails}>
            <Text style={styles.displayName}>{post.user.displayName}</Text>
            <Text style={styles.username}>@{post.user.username}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.moreButton}>
          <Icon name="ellipsis-horizontal" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Image */}
      {post.imageUrl && (
        <FastImage
          source={{uri: post.imageUrl}}
          style={styles.postImage}
          resizeMode={FastImage.resizeMode.cover}
        />
      )}

      {/* Audio Player */}
      {post.audioUrl && (
        <View style={styles.audioContainer}>
          <LinearGradient
            colors={[colors.cardBackground, colors.secondaryBackground]}
            style={styles.audioPlayer}>
            <TouchableOpacity
              onPress={handlePlayPause}
              style={styles.playButton}>
              <Icon
                name={isCurrentTrackPlaying ? 'pause' : 'play'}
                size={24}
                color={colors.textPrimary}
              />
            </TouchableOpacity>
            
            <View style={styles.audioInfo}>
              <Text style={styles.audioTitle} numberOfLines={1}>
                {post.audioTitle || 'Untitled'}
              </Text>
              <Text style={styles.audioArtist} numberOfLines={1}>
                {post.audioArtist || post.user.displayName}
              </Text>
            </View>

            <AudioWaveform
              audioUrl={post.audioUrl}
              isPlaying={isCurrentTrackPlaying}
              style={styles.waveform}
            />
          </LinearGradient>
        </View>
      )}

      {/* Caption */}
      {post.caption && (
        <View style={styles.captionContainer}>
          <Text style={styles.caption}>
            <Text style={styles.username}>@{post.user.username} </Text>
            {post.caption}
          </Text>
        </View>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <View style={styles.leftActions}>
          <TouchableOpacity onPress={handleLike} style={styles.actionButton}>
            <Icon
              name={liked ? 'heart' : 'heart-outline'}
              size={24}
              color={liked ? colors.error : colors.textPrimary}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleComment} style={styles.actionButton}>
            <Icon name="chatbubble-outline" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleShare} style={styles.actionButton}>
            <Icon name="paper-plane-outline" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.actionButton}>
          <Icon name="bookmark-outline" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Likes and Comments Count */}
      <View style={styles.stats}>
        {likesCount > 0 && (
          <Text style={styles.likesText}>
            {likesCount} {likesCount === 1 ? 'like' : 'likes'}
          </Text>
        )}
        {post.comments > 0 && (
          <TouchableOpacity onPress={handleComment}>
            <Text style={styles.commentsText}>
              View all {post.comments} comments
            </Text>
          </TouchableOpacity>
        )}
        <Text style={styles.timestamp}>{post.createdAt}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primaryBackground,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: dimensions.defaultPadding,
    paddingVertical: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: dimensions.avatarSize,
    height: dimensions.avatarSize,
    borderRadius: dimensions.avatarSize / 2,
  },
  avatarPlaceholder: {
    width: dimensions.avatarSize,
    height: dimensions.avatarSize,
    borderRadius: dimensions.avatarSize / 2,
    backgroundColor: colors.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userDetails: {
    marginLeft: 12,
  },
  displayName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  username: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  moreButton: {
    padding: 8,
  },
  postImage: {
    width: dimensions.screenWidth,
    height: dimensions.postImageHeight,
  },
  audioContainer: {
    paddingHorizontal: dimensions.defaultPadding,
    paddingVertical: 12,
  },
  audioPlayer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: dimensions.borderRadius,
  },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  audioInfo: {
    flex: 1,
    marginRight: 12,
  },
  audioTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  audioArtist: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  waveform: {
    width: 80,
    height: 40,
  },
  captionContainer: {
    paddingHorizontal: dimensions.defaultPadding,
    paddingVertical: 8,
  },
  caption: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: dimensions.defaultPadding,
    paddingVertical: 8,
  },
  leftActions: {
    flexDirection: 'row',
  },
  actionButton: {
    marginRight: 16,
    padding: 4,
  },
  stats: {
    paddingHorizontal: dimensions.defaultPadding,
    paddingBottom: 12,
  },
  likesText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  commentsText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 12,
    color: colors.textTertiary,
  },
});

export default PostCard;
