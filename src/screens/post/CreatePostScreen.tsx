import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  ScrollView,
} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import DocumentPicker from 'react-native-document-picker';
import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/Ionicons';
import {useAuth} from '../../contexts/AuthContext';
import {colors} from '../../constants/colors';
import {dimensions} from '../../constants/dimensions';
import {PostService} from '../../services/PostService';

const CreatePostScreen: React.FC = () => {
  const {user} = useAuth();
  const [caption, setCaption] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedAudio, setSelectedAudio] = useState<any>(null);
  const [audioTitle, setAudioTitle] = useState('');
  const [audioArtist, setAudioArtist] = useState('');
  const [loading, setLoading] = useState(false);

  const handleImagePicker = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1080,
        maxHeight: 1080,
      },
      (response) => {
        if (response.assets && response.assets[0]) {
          setSelectedImage(response.assets[0].uri!);
        }
      }
    );
  };

  const handleAudioPicker = async () => {
    try {
      const result = await DocumentPicker.pickSingle({
        type: [DocumentPicker.types.audio],
      });
      
      setSelectedAudio(result);
      // Extract filename as default title
      const filename = result.name?.replace(/\.[^/.]+$/, '') || 'Untitled';
      setAudioTitle(filename);
    } catch (error) {
      if (!DocumentPicker.isCancel(error)) {
        Alert.alert('Error', 'Failed to select audio file');
      }
    }
  };

  const handleCreatePost = async () => {
    if (!caption.trim() && !selectedImage && !selectedAudio) {
      Alert.alert('Error', 'Please add some content to your post');
      return;
    }

    if (!user) {
      Alert.alert('Error', 'You must be logged in to create a post');
      return;
    }

    setLoading(true);
    try {
      await PostService.createPost({
        caption: caption.trim(),
        imageUri: selectedImage || undefined,
        audioUri: selectedAudio?.uri || undefined,
        audioTitle: audioTitle.trim() || undefined,
        audioArtist: audioArtist.trim() || undefined,
        userId: user.uid,
      });

      // Reset form
      setCaption('');
      setSelectedImage(null);
      setSelectedAudio(null);
      setAudioTitle('');
      setAudioArtist('');

      Alert.alert('Success', 'Post created successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to create post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
  };

  const removeAudio = () => {
    setSelectedAudio(null);
    setAudioTitle('');
    setAudioArtist('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Create Post</Text>
        <TouchableOpacity
          style={[styles.postButton, loading && styles.disabledButton]}
          onPress={handleCreatePost}
          disabled={loading}>
          <Text style={styles.postButtonText}>
            {loading ? 'Posting...' : 'Post'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Caption Input */}
        <View style={styles.captionContainer}>
          <TextInput
            style={styles.captionInput}
            placeholder="What's on your mind?"
            placeholderTextColor={colors.textTertiary}
            value={caption}
            onChangeText={setCaption}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Selected Image */}
        {selectedImage && (
          <View style={styles.mediaContainer}>
            <FastImage
              source={{uri: selectedImage}}
              style={styles.selectedImage}
              resizeMode={FastImage.resizeMode.cover}
            />
            <TouchableOpacity style={styles.removeButton} onPress={removeImage}>
              <Icon name="close-circle" size={24} color={colors.error} />
            </TouchableOpacity>
          </View>
        )}

        {/* Selected Audio */}
        {selectedAudio && (
          <View style={styles.audioContainer}>
            <View style={styles.audioHeader}>
              <Icon name="musical-note" size={24} color={colors.primary} />
              <Text style={styles.audioFileName}>{selectedAudio.name}</Text>
              <TouchableOpacity onPress={removeAudio}>
                <Icon name="close-circle" size={24} color={colors.error} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.audioInputs}>
              <TextInput
                style={styles.audioInput}
                placeholder="Song title"
                placeholderTextColor={colors.textTertiary}
                value={audioTitle}
                onChangeText={setAudioTitle}
              />
              <TextInput
                style={styles.audioInput}
                placeholder="Artist name"
                placeholderTextColor={colors.textTertiary}
                value={audioArtist}
                onChangeText={setAudioArtist}
              />
            </View>
          </View>
        )}

        {/* Media Options */}
        <View style={styles.mediaOptions}>
          <TouchableOpacity style={styles.mediaOption} onPress={handleImagePicker}>
            <Icon name="image-outline" size={24} color={colors.primary} />
            <Text style={styles.mediaOptionText}>Add Photo</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.mediaOption} onPress={handleAudioPicker}>
            <Icon name="musical-note-outline" size={24} color={colors.primary} />
            <Text style={styles.mediaOptionText}>Add Audio</Text>
          </TouchableOpacity>
        </View>

        {/* Tips */}
        <View style={styles.tipsContainer}>
          <Text style={styles.tipsTitle}>Tips for great posts:</Text>
          <Text style={styles.tipText}>• Share your favorite music moments</Text>
          <Text style={styles.tipText}>• Add engaging captions</Text>
          <Text style={styles.tipText}>• Use relevant hashtags</Text>
          <Text style={styles.tipText}>• Credit original artists</Text>
        </View>
      </ScrollView>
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
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  postButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: dimensions.borderRadiusLarge,
  },
  disabledButton: {
    opacity: 0.6,
  },
  postButtonText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: dimensions.defaultPadding,
  },
  captionContainer: {
    marginVertical: 16,
  },
  captionInput: {
    backgroundColor: colors.cardBackground,
    borderRadius: dimensions.borderRadius,
    padding: 16,
    fontSize: 16,
    color: colors.textPrimary,
    minHeight: 120,
    borderWidth: 1,
    borderColor: colors.borderColor,
  },
  mediaContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  selectedImage: {
    width: '100%',
    height: 300,
    borderRadius: dimensions.borderRadius,
  },
  removeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: colors.overlay,
    borderRadius: 12,
  },
  audioContainer: {
    backgroundColor: colors.cardBackground,
    borderRadius: dimensions.borderRadius,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.borderColor,
  },
  audioHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  audioFileName: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  audioInputs: {
    gap: 12,
  },
  audioInput: {
    backgroundColor: colors.primaryBackground,
    borderRadius: dimensions.borderRadius,
    padding: 12,
    fontSize: 14,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.borderColor,
  },
  mediaOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 24,
  },
  mediaOption: {
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.cardBackground,
    borderRadius: dimensions.borderRadius,
    flex: 1,
    marginHorizontal: 8,
  },
  mediaOptionText: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '500',
    marginTop: 8,
  },
  tipsContainer: {
    backgroundColor: colors.cardBackground,
    borderRadius: dimensions.borderRadius,
    padding: 16,
    marginVertical: 16,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  tipText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
});

export default CreatePostScreen;
