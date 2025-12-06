import React, { useMemo, useRef, useState } from 'react';
import { View, Pressable, Text, StyleSheet, Animated, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const C = {
  bg: '#EEF5EF',
  olive650: '#38442D',
  light: '#ECF5ED',
  sub: '#B6C6B8',
  lime: '#D9FF8B',
  active: '#4F8BFF',
};

const ICONS = {
  Home: 'home',
  Sleep: 'moon',
  Water: 'water',
  Relax: 'musical-notes',
  Stats: 'bar-chart',
  Settings: 'settings',
};

export default function OliveTabBar({ state, descriptors, navigation }) {
  const [width, setWidth] = useState(0);
  const tabW = width / state.routes.length || 0;

  const x = useRef(new Animated.Value(state.index)).current;
  React.useEffect(() => {
    Animated.spring(x, { toValue: state.index, useNativeDriver: true, bounciness: 8, speed: 14 }).start();
  }, [state.index]);

  const translateX = useMemo(() => {
    const input = state.routes.map((_, i) => i);
    const output = state.routes.map((_, i) => i * tabW + tabW / 2 - 18);
    return x.interpolate({ inputRange: input, outputRange: output });
  }, [x, tabW, state.routes]);

  return (
    <View style={s.wrap} pointerEvents="box-none">
      <View style={s.shadowBox} />
      <View style={s.bar} onLayout={e => setWidth(e.nativeEvent.layout.width)}>
        {tabW > 0 && <Animated.View style={[s.indicator, { transform: [{ translateX }] }]} />}

        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            options.tabBarLabel ?? options.title ?? route.name;

          const isFocused = state.index === index;
          const iconName = ICONS[route.name] || 'ellipse';

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
          };

          return (
            <Pressable key={route.key} onPress={onPress} style={s.tab} accessibilityRole="button">
              <Ionicons
                name={iconName}
                size={22}
                color={isFocused ? C.active : C.sub}
                style={{ marginBottom: 2 }}
              />
              <Text style={[s.label, { color: isFocused ? C.light : C.sub }]} numberOfLines={1}>
                {typeof label === 'string' ? label : route.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  shadowBox: {
    position: 'absolute', left: 20, right: 20, bottom: 14, height: 64, borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.08)', opacity: Platform.OS === 'ios' ? 0.15 : 0.1,
  },
  bar: {
    marginHorizontal: 20, marginBottom: 16, height: 64,
    backgroundColor: C.olive650, borderRadius: 22, flexDirection: 'row',
    paddingHorizontal: 8, alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10, elevation: 6,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 11, fontWeight: '700' },
  indicator: {
    position: 'absolute', width: 36, height: 36, backgroundColor: C.lime, borderRadius: 18, top: 6,
  },
});
