import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {View, Text, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {colors} from '../constants/colors';
import {dimensions} from '../constants/dimensions';
import {useAuth} from '../contexts/AuthContext';
import HomeScreen from '../screens/home/HomeScreen';
import SearchScreen from '../screens/search/SearchScreen';
import CreatePostScreen from '../screens/post/CreatePostScreen';
import ActivityScreen from '../screens/activity/ActivityScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import FastImage from 'react-native-fast-image';

const Tab = createBottomTabNavigator();

const CustomTabBar = ({state, descriptors, navigation}: any) => {
  const {userProfile} = useAuth();

  return (
    <View style={{
      flexDirection: 'row',
      backgroundColor: colors.navBarBackground,
      borderTopWidth: 0.5,
      borderTopColor: colors.borderColor,
      paddingVertical: 8,
      paddingHorizontal: dimensions.defaultPadding,
    }}>
      {state.routes.map((route: any, index: number) => {
        const {options} = descriptors[route.key];
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const getIconName = () => {
          switch (route.name) {
            case 'Home':
              return isFocused ? 'home' : 'home-outline';
            case 'Search':
              return isFocused ? 'search' : 'search-outline';
            case 'CreatePost':
              return 'add';
            case 'Activity':
              return isFocused ? 'heart' : 'heart-outline';
            case 'Profile':
              return isFocused ? 'person' : 'person-outline';
            default:
              return 'home-outline';
          }
        };

        if (route.name === 'CreatePost') {
          return (
            <TouchableOpacity
              key={index}
              onPress={onPress}
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: 12,
              }}>
              <View style={{
                width: 28,
                height: 28,
                borderRadius: 6,
                borderWidth: 2,
                borderColor: isFocused ? colors.primary : colors.navBarInactive,
                backgroundColor: isFocused ? colors.primary : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <Icon
                  name={getIconName()}
                  size={18}
                  color={isFocused ? colors.primaryBackground : colors.navBarInactive}
                />
              </View>
            </TouchableOpacity>
          );
        }

        if (route.name === 'Profile') {
          return (
            <TouchableOpacity
              key={index}
              onPress={onPress}
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: 12,
              }}>
              <View style={{
                borderRadius: 16,
                borderWidth: isFocused ? 2 : 0,
                borderColor: colors.primary,
                padding: isFocused ? 2 : 0,
              }}>
                {userProfile?.photoURL ? (
                  <FastImage
                    source={{uri: userProfile.photoURL}}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 14,
                    }}
                  />
                ) : (
                  <Icon
                    name={getIconName()}
                    size={28}
                    color={isFocused ? colors.navBarActive : colors.navBarInactive}
                  />
                )}
              </View>
            </TouchableOpacity>
          );
        }

        return (
          <TouchableOpacity
            key={index}
            onPress={onPress}
            style={{
              flex: 1,
              alignItems: 'center',
              paddingVertical: 12,
            }}>
            <Icon
              name={getIconName()}
              size={28}
              color={isFocused ? colors.navBarActive : colors.navBarInactive}
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{headerShown: false}}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="CreatePost" component={CreatePostScreen} />
      <Tab.Screen name="Activity" component={ActivityScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

export default MainTabNavigator;
