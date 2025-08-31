import React, {useEffect, useRef} from 'react';
import {View, StyleSheet, Animated} from 'react-native';
import {colors} from '../constants/colors';

interface AudioWaveformProps {
  audioUrl: string;
  isPlaying: boolean;
  style?: any;
}

const AudioWaveform: React.FC<AudioWaveformProps> = ({
  audioUrl,
  isPlaying,
  style,
}) => {
  const animatedValues = useRef(
    Array.from({length: 20}, () => new Animated.Value(0.3))
  ).current;

  useEffect(() => {
    if (isPlaying) {
      startAnimation();
    } else {
      stopAnimation();
    }
  }, [isPlaying]);

  const startAnimation = () => {
    const animations = animatedValues.map((animatedValue, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(animatedValue, {
            toValue: Math.random() * 0.8 + 0.2,
            duration: 300 + Math.random() * 200,
            useNativeDriver: false,
          }),
          Animated.timing(animatedValue, {
            toValue: Math.random() * 0.8 + 0.2,
            duration: 300 + Math.random() * 200,
            useNativeDriver: false,
          }),
        ])
      )
    );

    Animated.stagger(50, animations).start();
  };

  const stopAnimation = () => {
    animatedValues.forEach(animatedValue => {
      Animated.timing(animatedValue, {
        toValue: 0.3,
        duration: 200,
        useNativeDriver: false,
      }).start();
    });
  };

  return (
    <View style={[styles.container, style]}>
      {animatedValues.map((animatedValue, index) => (
        <Animated.View
          key={index}
          style={[
            styles.bar,
            {
              height: animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: [4, 32],
              }),
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bar: {
    width: 2,
    backgroundColor: colors.primary,
    borderRadius: 1,
    marginHorizontal: 1,
  },
});

export default AudioWaveform;
