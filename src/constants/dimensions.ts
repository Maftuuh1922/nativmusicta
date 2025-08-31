import {Dimensions} from 'react-native';

const {width, height} = Dimensions.get('window');

export const dimensions = {
  screenWidth: width,
  screenHeight: height,
  
  // Padding and margins
  defaultPadding: 16,
  smallPadding: 8,
  largePadding: 24,
  
  // Component sizes
  tabBarHeight: 60,
  headerHeight: 56,
  postImageHeight: width,
  avatarSize: 32,
  avatarSizeLarge: 80,
  
  // Border radius
  borderRadius: 8,
  borderRadiusLarge: 12,
  borderRadiusSmall: 4,
};
