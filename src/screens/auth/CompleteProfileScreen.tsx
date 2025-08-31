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
import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/Ionicons';
import {useAuth} from '../../contexts/AuthContext';
import {colors} from '../../constants/colors';
import {dimensions} from '../../constants/dimensions';

const CompleteProfileScreen: React.FC = () => {
  const {user, updateUserProfile} = useAuth();
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    displayName: user?.displayName || '',
    bio: '',
    username: '',
    photoURL: user?.photoURL || '',
  });

  const handleImagePicker = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 800,
        maxHeight: 800,
      },
      (response) => {
        if (response.assets && response.assets[0]) {
          setProfileData(prev => ({
            ...prev,
            photoURL: response.assets![0].uri!,
          }));
        }
      }
    );
  };

  const handleCompleteProfile = async () => {
    if (!profileData.displayName.trim() || !profileData.username.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      await updateUserProfile({
        ...profileData,
        isProfileComplete: true,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        <Text style={styles.title}>Complete Your Profile</Text>
        <Text style={styles.subtitle}>
          Let's set up your MUSCTA profile to get started
        </Text>

        <View style={styles.avatarContainer}>
          <TouchableOpacity onPress={handleImagePicker} style={styles.avatarButton}>
            {profileData.photoURL ? (
              <FastImage
                source={{uri: profileData.photoURL}}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Icon name="camera" size={32} color={colors.textSecondary} />
              </View>
            )}
            <View style={styles.cameraIcon}>
              <Icon name="camera" size={16} color={colors.textPrimary} />
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.formContainer}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Display Name *</Text>
            <TextInput
              style={styles.input}
              value={profileData.displayName}
              onChangeText={(text) =>
                setProfileData(prev => ({...prev, displayName: text}))
              }
              placeholder="Enter your display name"
              placeholderTextColor={colors.textTertiary}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Username *</Text>
            <TextInput
              style={styles.input}
              value={profileData.username}
              onChangeText={(text) =>
                setProfileData(prev => ({...prev, username: text.toLowerCase()}))
              }
              placeholder="Enter your username"
              placeholderTextColor={colors.textTertiary}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Bio</Text>
            <TextInput
              style={[styles.input, styles.bioInput]}
              value={profileData.bio}
              onChangeText={(text) =>
                setProfileData(prev => ({...prev, bio: text}))
              }
              placeholder="Tell us about yourself..."
              placeholderTextColor={colors.textTertiary}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.completeButton, loading && styles.disabledButton]}
          onPress={handleCompleteProfile}
          disabled={loading}>
          <Text style={styles.buttonText}>
            {loading ? 'Completing...' : 'Complete Profile'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primaryBackground,
  },
  content: {
    flex: 1,
    paddingHorizontal: dimensions.defaultPadding,
    paddingTop: dimensions.largePadding,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarButton: {
    position: 'relative',
  },
  avatar: {
    width: dimensions.avatarSizeLarge,
    height: dimensions.avatarSizeLarge,
    borderRadius: dimensions.avatarSizeLarge / 2,
  },
  avatarPlaceholder: {
    width: dimensions.avatarSizeLarge,
    height: dimensions.avatarSizeLarge,
    borderRadius: dimensions.avatarSizeLarge / 2,
    backgroundColor: colors.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  formContainer: {
    marginBottom: 32,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.cardBackground,
    borderRadius: dimensions.borderRadius,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.borderColor,
  },
  bioInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  completeButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: dimensions.borderRadiusLarge,
    alignItems: 'center',
    marginBottom: 32,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default CompleteProfileScreen;
