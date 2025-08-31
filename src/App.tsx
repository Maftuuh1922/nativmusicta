import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {StatusBar} from 'react-native';
import AuthNavigator from './navigation/AuthNavigator';
import {AuthProvider} from './contexts/AuthContext';
import {PlayerProvider} from './contexts/PlayerContext';
import {colors} from './constants/colors';

const App: React.FC = () => {
  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <SafeAreaProvider>
        <StatusBar
          barStyle="light-content"
          backgroundColor={colors.primaryBackground}
          translucent
        />
        <AuthProvider>
          <PlayerProvider>
            <NavigationContainer>
              <AuthNavigator />
            </NavigationContainer>
          </PlayerProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

export default App;
