# MUSCTA - Music Social Media App

A React Native music social media application similar to Instagram but for music lovers. Share your favorite music moments, discover new artists, and connect with fellow music enthusiasts.

## Features

- 🎵 **Music Sharing**: Share audio clips with visual posts
- 📱 **Social Feed**: Timeline with music posts from followed users
- 🔍 **Search**: Find users, music, and hashtags
- ❤️ **Interactions**: Like, comment, and share posts
- 👤 **User Profiles**: Customizable profiles with bio and stats
- 🔔 **Activity Feed**: Real-time notifications for interactions
- 🎧 **Audio Player**: Built-in music player with waveform visualization
- 🔐 **Authentication**: Google Sign-in integration
- 📱 **Stories**: Share temporary music moments
- 💬 **Real-time Chat**: Connect with other music lovers

## Tech Stack

- **Framework**: React Native 0.72.6
- **Language**: TypeScript
- **State Management**: React Context API
- **Navigation**: React Navigation v6
- **Backend**: Firebase (Auth, Firestore, Storage)
- **Audio**: React Native Track Player
- **UI Components**: Custom components with modern design
- **Image Handling**: React Native Fast Image
- **Animations**: React Native Reanimated

## Prerequisites

- Node.js (v16 or higher)
- React Native CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)
- Firebase project setup

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd MusctaApp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **iOS Setup** (macOS only)
   ```bash
   cd ios && pod install && cd ..
   ```

4. **Firebase Configuration**
   - Create a Firebase project at https://console.firebase.google.com
   - Add Android/iOS apps to your Firebase project
   - Download `google-services.json` (Android) and `GoogleService-Info.plist` (iOS)
   - Place the files in the appropriate directories:
     - Android: `android/app/google-services.json`
     - iOS: `ios/MusctaApp/GoogleService-Info.plist`

5. **Google Sign-In Setup**
   - Get your Web Client ID from Firebase Console
   - Update `AuthContext.tsx` with your Web Client ID

6. **Audio Permissions**
   - The app requires microphone and storage permissions
   - Permissions are handled automatically on first use

## Running the App

### Android
```bash
npm run android
```

### iOS
```bash
npm run ios
```

### Start Metro Bundler
```bash
npm start
```

## Firebase Setup

### 1. Authentication
- Enable Google Sign-in in Firebase Console
- Add your SHA-1 fingerprint for Android

### 2. Firestore Database
Create the following collections:
- `users` - User profiles and data
- `posts` - Music posts and content
- `activities` - User interactions and notifications
- `likes` - Post likes tracking
- `comments` - Post comments
- `following` - User following relationships

### 3. Storage
- Enable Firebase Storage for image and audio uploads
- Configure security rules for authenticated users

### 4. Security Rules

**Firestore Rules:**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /posts/{postId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == resource.data.userId;
    }
    
    match /activities/{activityId} {
      allow read: if request.auth != null && request.auth.uid == resource.data.targetUserId;
      allow write: if request.auth != null;
    }
  }
}
```

**Storage Rules:**
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /posts/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Project Structure

```
src/
├── components/          # Reusable UI components
├── constants/          # App constants (colors, dimensions)
├── contexts/           # React Context providers
├── navigation/         # Navigation configuration
├── screens/           # App screens
│   ├── auth/          # Authentication screens
│   ├── home/          # Home feed screen
│   ├── search/        # Search functionality
│   ├── post/          # Post creation
│   ├── activity/      # Activity feed
│   └── profile/       # User profile
└── services/          # API and business logic
```

## Key Components

### Authentication
- Google Sign-in integration
- Profile completion flow
- Persistent authentication state

### Music Player
- Audio playback with Track Player
- Waveform visualization
- Background playback support

### Post Creation
- Image and audio upload
- Caption and metadata input
- Firebase Storage integration

### Social Features
- Follow/unfollow users
- Like and comment on posts
- Real-time activity notifications

## Development

### Adding New Features
1. Create components in `src/components/`
2. Add screens in appropriate `src/screens/` subdirectory
3. Update navigation in `src/navigation/`
4. Add services in `src/services/`

### Styling
- Use the color constants from `src/constants/colors.ts`
- Follow the dimension constants from `src/constants/dimensions.ts`
- Maintain consistent styling across components

### State Management
- Use React Context for global state
- Keep component-specific state local
- Use custom hooks for reusable logic

## Troubleshooting

### Common Issues

1. **Metro bundler issues**
   ```bash
   npx react-native start --reset-cache
   ```

2. **Android build issues**
   ```bash
   cd android && ./gradlew clean && cd ..
   ```

3. **iOS build issues**
   ```bash
   cd ios && pod install && cd ..
   ```

4. **Firebase connection issues**
   - Verify configuration files are in correct locations
   - Check Firebase project settings
   - Ensure authentication is enabled

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please open an issue in the repository or contact the development team.

---

**MUSCTA** - Where Music Meets Social Media 🎵
