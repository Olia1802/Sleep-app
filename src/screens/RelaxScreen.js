import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, Pressable, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const C = {
  bg: '#F3F7F4',
  olive700: '#2F3925',
  olive650: '#38442D',
  olive600: '#42503A',
  textLight: '#ECF5ED',
  textSub: '#B6C6B8',
  lime: '#D9FF8B',
};

const MOODS = [
  { id: '1', title: 'Sleeping playlist', emoji: '😴' },
  { id: '2', title: 'Sleepy mood', emoji: '🌙' },
  { id: '3', title: 'Morning playlist', emoji: '🌤️' },
];

const TRACKS = [
  {
    id: 't1',
    title: 'Night Ocean',
    artist: 'Sleepy Waves',
    img: 'https://picsum.photos/seed/ocean/1200/600',
  },
  {
    id: 't2',
    title: 'Soft Rain',
    artist: 'Calm Nature',
    img: 'https://picsum.photos/seed/rain/1200/600',
  },
  {
    id: 't3',
    title: 'Deep Forest',
    artist: 'Green Echo',
    img: 'https://picsum.photos/seed/forest/1200/600',
  },
];

export default function RelaxScreen() {
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [progress, setProgress] = useState(0);
  const track = TRACKS[current];

  const togglePlay = () => {
    setPlaying((p) => !p);
  };

  const prev = () => {
    setCurrent((i) => (i - 1 + TRACKS.length) % TRACKS.length);
    setProgress(0);
  };

  const next = () => {
    setCurrent((i) => (i + 1) % TRACKS.length);
    setProgress(0);
  };

  const progressWidth = `${Math.min(100, Math.max(0, progress * 100))}%`;

  const timeText = '0:00 / 0:00';

  return (
    <View style={s.wrap}>
      <Text style={s.h1}></Text>

      <View style={s.hero}>
        <Image source={{ uri: track?.img }} style={s.img} />
        <View style={s.heroOverlay} />

        <View style={s.playCenter}>
          <Pressable onPress={togglePlay} style={s.playCircle}>
            <Ionicons name={playing ? 'pause' : 'play'} size={28} color="#0F1A10" />
          </Pressable>
        </View>

        <View style={s.heroCaption}>
          <Text style={s.trackTitle} numberOfLines={1}>
            {track?.title}
          </Text>
          <Text style={s.trackArtist} numberOfLines={1}>
            {track?.artist}
          </Text>
        </View>
      </View>

      <View style={s.player}>
        <View style={s.controls}>
          <IconBtn name="play-skip-back" onPress={prev} />
          <Pressable onPress={togglePlay} style={s.playBtn}>
            <Ionicons name={playing ? 'pause' : 'play'} size={22} color="#0F1A10" />
            <Text style={s.playBtnText}>{playing ? 'PAUSE' : 'PLAY'}</Text>
          </Pressable>
          <IconBtn name="play-skip-forward" onPress={next} />
        </View>

        <View style={s.progressBar}>
          <View style={[s.progressFill, { width: progressWidth }]} />
        </View>
        <Text style={s.time}>{timeText}</Text>
      </View>

      <Text style={s.section}>Mood offers</Text>
      <FlatList
        data={MOODS}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => (
          <View style={s.row}>
            <Text style={s.emoji}>{item.emoji}</Text>
            <Text style={s.rowTitle}>{item.title}</Text>
            <Ionicons name="heart-outline" size={22} color={C.textSub} />
          </View>
        )}
      />
    </View>
  );
}

function IconBtn({ name, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [s.iconBtn, pressed && { opacity: 0.8 }]}
    >
      <Ionicons name={name} size={20} color={C.textLight} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, padding: 16, gap: 12, backgroundColor: C.bg },
  h1: { fontSize: 28, fontWeight: '900', color: '#20301F' },

  hero: {
    height: 190,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#d1d5db',
  },
  img: { width: '100%', height: '100%' },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.22)' },
  playCenter: { position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' },
  playCircle: { backgroundColor: C.lime, borderRadius: 999, padding: 14 },
  heroCaption: { position: 'absolute', left: 12, right: 12, bottom: 10 },
  trackTitle: { color: C.textLight, fontSize: 16, fontWeight: '800' },
  trackArtist: { color: C.textSub, fontSize: 12 },

  player: { backgroundColor: C.olive650, borderRadius: 20, padding: 14 },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.olive700,
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: C.lime,
  },
  playBtnText: { color: '#0F1A10', fontWeight: '900' },
  progressBar: { height: 8, backgroundColor: '#2B3522', borderRadius: 999, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: C.lime },
  time: { color: C.textSub, marginTop: 6, fontSize: 12 },

  section: { marginTop: 8, fontWeight: '900', color: '#20301F', fontSize: 18 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: C.olive650,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 14,
    marginTop: 10,
  },
  emoji: { fontSize: 20 },
  rowTitle: { flex: 1, fontSize: 16, color: C.textLight, fontWeight: '700' },
});
