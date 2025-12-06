import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const C = {
  bg: '#F3F7F4',
  olive700: '#2F3925',
  olive650: '#38442D',
  olive600: '#42503A',
  textLight: '#ECF5ED',
  textSub: '#B6C6B8',
  lime: '#D9FF8B',
  blue: '#3B82F6',
};

const MOCK_TRACKS = [
  { id: 't1', title: 'Night Ocean', artist: 'Sleepy Waves', durationSec: 240 },
  { id: 't2', title: 'Soft Rain', artist: 'Calm Nature', durationSec: 180 },
  { id: 't3', title: 'Deep Forest', artist: 'Green Echo', durationSec: 210 },
];

const MOODS = [
  { id: 'm1', icon: '😴', title: 'Sleeping playlist' },
  { id: 'm2', icon: '🌙', title: 'Sleepy mood' },
  { id: 'm3', icon: '🌤️', title: 'Morning playlist' },
];

export default function MusicScreen() {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fav, setFav] = useState({});

  const track = MOCK_TRACKS[current];
  const msTotal = (track?.durationSec || 0) * 1000;

  const timerRef = useRef(null);
  useEffect(() => {
    if (!playing) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      setProgress((p) => {
        const next = p + 1000 / msTotal;
        if (next >= 1) {
          onNext();
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [playing, msTotal]);

  function onPlayToggle() {
    setPlaying((v) => !v);
  }
  function onNext() {
    setCurrent((i) => (i + 1) % MOCK_TRACKS.length);
    setProgress(0);
  }
  function onPrev() {
    setCurrent((i) => (i - 1 + MOCK_TRACKS.length) % MOCK_TRACKS.length);
    setProgress(0);
  }

  const progressWidth = `${Math.min(100, Math.max(0, progress * 100))}%`;

  const timeText = useMemo(() => {
    const total = track?.durationSec || 0;
    const cur = Math.floor(total * progress);
    const mm = (n) => String(Math.floor(n / 60)).padStart(1, '0');
    const ss = (n) => String(n % 60).padStart(2, '0');
    return `${mm(cur)}:${ss(cur)} / ${mm(total)}:${ss(total)}`;
  }, [track, progress]);


  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!playing) {
      pulse.stopAnimation();
      pulse.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 800, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [playing]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });

  return (
    <View style={s.container}>
      <Text style={s.title}>Night Mood</Text>

      <View style={s.hero}>
        <Animated.View style={[s.playIconWrap, { transform: [{ scale }] }]}>
          <Ionicons name="play" size={52} color={C.textLight} />
        </Animated.View>
      </View>

      <View style={s.player}>
        <View style={{ flex: 1 }}>
          <Text style={s.trackTitle} numberOfLines={1}>{track?.title}</Text>
          <Text style={s.trackArtist} numberOfLines={1}>{track?.artist}</Text>

          <View style={s.progressBar}>
            <View style={[s.progressFill, { width: progressWidth }]} />
          </View>
          <Text style={s.time}>{timeText}</Text>
        </View>

        <View style={s.controls}>
          <IconBtn name="play-skip-back" onPress={onPrev} />
          <Pressable onPress={onPlayToggle} style={({ pressed }) => [s.playBtn, pressed && { opacity: 0.9 }]}>
            <Ionicons name={playing ? 'pause' : 'play'} size={24} color="#0F1A10" />
            <Text style={s.playBtnText}>{playing ? 'PAUSE' : 'PLAY'}</Text>
          </Pressable>
          <IconBtn name="play-skip-forward" onPress={onNext} />
        </View>
      </View>

      <Text style={s.section}>Mood offers</Text>
      <View style={s.list}>
        {MOODS.map((m) => (
          <Pressable key={m.id} style={s.listItem} onPress={() => {}}>
            <Text style={s.moodIcon}>{m.icon}</Text>
            <Text style={s.moodTitle}>{m.title}</Text>
            <Pressable
              hitSlop={10}
              onPress={() => setFav((f) => ({ ...f, [m.id]: !f[m.id] }))}
              style={({ pressed }) => [s.heart, pressed && { opacity: 0.7 }]}
            >
              <Ionicons
                name={fav[m.id] ? 'heart' : 'heart-outline'}
                size={22}
                color={fav[m.id] ? '#ff6781' : C.textSub}
              />
            </Pressable>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function IconBtn({ name, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.iconBtn, pressed && { opacity: 0.7 }]}>
      <Ionicons name={name} size={22} color={C.textLight} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, padding: 16 },
  title: { fontSize: 28, fontWeight: '900', color: '#20301F', marginBottom: 12 },

  hero: {
    backgroundColor: C.olive650,
    borderRadius: 20,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    overflow: 'hidden',
  },
  playIconWrap: {
    backgroundColor: 'rgba(255,255,255,0.10)',
    padding: 18,
    borderRadius: 999,
  },

  player: {
    backgroundColor: C.olive650,
    borderRadius: 20,
    padding: 14,
    marginBottom: 16,
  },
  trackTitle: { color: C.textLight, fontSize: 18, fontWeight: '800' },
  trackArtist: { color: C.textSub, marginTop: 2 },
  progressBar: {
    height: 8,
    backgroundColor: '#2B3522',
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 8,
  },
  progressFill: { height: '100%', backgroundColor: C.lime },

  time: { color: C.textSub, marginTop: 6, fontSize: 12 },

  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  iconBtn: {
    width: 40, height: 40, borderRadius: 999, alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.olive700,
  },
  playBtn: {
    backgroundColor: C.lime,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  playBtnText: { color: '#0F1A10', fontWeight: '900' },

  section: { color: '#20301F', fontWeight: '900', fontSize: 18, marginBottom: 8 },
  list: { backgroundColor: 'transparent' },
  listItem: {
    backgroundColor: C.olive650,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  moodIcon: { fontSize: 22, marginRight: 10 },
  moodTitle: { color: C.textLight, fontSize: 16, fontWeight: '700', flex: 1 },
  heart: { padding: 6 },
});
