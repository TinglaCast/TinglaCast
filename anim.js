import React, { useEffect, useRef } from 'react';
import { Animated, Easing, TouchableWithoutFeedback, View, Text, Image, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export const FadeUp = ({ delay = 0, dy = 24, dur = 520, style, children }) => {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: dur, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View style={[{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [dy, 0] }) }] }, style]}>
      {children}
    </Animated.View>
  );
};

export const Press = ({ onPress, children, style, disabled, scale = 0.96 }) => {
  const v = useRef(new Animated.Value(1)).current;
  const to = (x) => Animated.spring(v, { toValue: x, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  return (
    <TouchableWithoutFeedback onPress={onPress} disabled={disabled} onPressIn={() => to(scale)} onPressOut={() => to(1)}>
      <Animated.View style={[{ transform: [{ scale: v }] }, style]}>{children}</Animated.View>
    </TouchableWithoutFeedback>
  );
};

export const Slide = ({ children }) => {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View style={{ flex: 1, opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [44, 0] }) }] }}>
      {children}
    </Animated.View>
  );
};

export const Splash = ({ tag, onDone }) => {
  const logo = useRef(new Animated.Value(0)).current;
  const txt = useRef(new Animated.Value(0)).current;
  const out = useRef(new Animated.Value(1)).current;
  const bars = useRef([0, 1, 2, 3, 4].map(() => new Animated.Value(0.3))).current;
  useEffect(() => {
    Animated.spring(logo, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }).start();
    Animated.timing(txt, { toValue: 1, duration: 600, delay: 450, useNativeDriver: true }).start();
    bars.forEach((b, i) =>
      Animated.loop(Animated.sequence([
        Animated.timing(b, { toValue: 1, duration: 360 + i * 50, delay: i * 80, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(b, { toValue: 0.3, duration: 360 + i * 50, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])).start()
    );
    const tm = setTimeout(() => Animated.timing(out, { toValue: 0, duration: 450, useNativeDriver: true }).start(() => onDone()), 2200);
    return () => clearTimeout(tm);
  }, []);
  return (
    <Animated.View style={[StyleSheet.absoluteFillObject, { opacity: out }]}>
      <LinearGradient colors={['#07241C', '#0F3D31', '#1F6F5C']} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={{ opacity: logo, transform: [{ scale: logo.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }}>
          <Image source={require('./icon.png')} style={{ width: 128, height: 128, borderRadius: 34 }} />
        </Animated.View>
        <View style={{ flexDirection: 'row', alignItems: 'center', height: 50, marginTop: 34 }}>
          {bars.map((b, i) => (
            <Animated.View key={i} style={{ width: 8, height: 46, borderRadius: 4, marginHorizontal: 4, backgroundColor: '#E0B73A', transform: [{ scaleY: b }] }} />
          ))}
        </View>
        <Animated.View style={{ opacity: txt, alignItems: 'center', marginTop: 26, transform: [{ translateY: txt.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }}>
          <Text style={{ color: '#fff', fontSize: 34, fontWeight: '800', letterSpacing: 0.5 }}>Tingla<Text style={{ color: '#E0B73A' }}>Cast</Text></Text>
          <Text style={{ color: '#CFE5DE', marginTop: 8, fontSize: 15 }}>{tag}</Text>
        </Animated.View>
      </LinearGradient>
    </Animated.View>
  );
};
