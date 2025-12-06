import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, Modal, TextInput,
  ScrollView, KeyboardAvoidingView, Platform, Animated
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import DateStrip from '../components/DateStrip';
import BarChart from '../components/BarChart';
import { setSleepWindow, addSleep } from '../store/sleepSlice';

const C = {
  bg: '#F3F7F4',
  olive700: '#2F3925',
  olive650: '#38442D',
  olive600: '#42503A',

  textLight: '#ECF5ED',
  textSub:   '#B6C6B8',

  accentLime:  '#D9FF8B',
  accentTeal:  '#2DE1C2',
  accentPeach: '#FFC8A2',
  bar:         '#B7FF66',
};

const todayISO = () => new Date().toISOString().slice(0, 10);
const pad2 = (n) => String(n).padStart(2, '0');
const clampRange = (n, min, max) => Math.max(min, Math.min(max, n));
function parseHHMM(s) {
  const [h='0', m='0'] = String(s || '').split(':');
  return { h: clampRange(+h || 0, 0, 23), m: clampRange(+m || 0, 0, 59) };
}
function diffHours(start, end) {
  const startMin = start.h * 60 + start.m;
  const endMin   = end.h   * 60 + end.m;
  const minutes  = endMin >= startMin ? (endMin - startMin) : (24 * 60 - startMin + endMin);
  return +(minutes / 60).toFixed(2);
}
const hoursToMinutes = (h) => Math.round((Number(h) || 0) * 60);

export default function HomeScreen() {
  const d = useDispatch();
  const sleepState = useSelector(s => s.sleep || { entries: [], windows: {} });
  const { entries, windows } = sleepState;

  const [selectedDay, setSelectedDay] = useState(todayISO());
  const winForDay = windows[selectedDay] || { startHHMM: '23:00', endHHMM: '07:00' };

  const days = useMemo(() => {
    const arr = [];
    const base = new Date(selectedDay);
    for (let i = 3; i >= 0; i--) { const t = new Date(base); t.setDate(base.getDate() - i); arr.push(t); }
    for (let i = 1; i <= 3; i++)  { const t = new Date(base); t.setDate(base.getDate() + i); arr.push(t); }
    return arr.map(d => d.toISOString().slice(0, 10));
  }, [selectedDay]);

  const entriesMap = useMemo(() => Object.fromEntries(entries.map(e => [e.dateISO, Number(e.hours) || 0])), [entries]);

  function minutesForDay(isoDate) {
    const w = windows[isoDate];
    if (w?.startHHMM && w?.endHHMM) {
      const S = parseHHMM(w.startHHMM);
      const E = parseHHMM(w.endHHMM);
      return Math.max(0, Math.round(diffHours(S, E) * 60));
    }
    if (isoDate in entriesMap) return hoursToMinutes(entriesMap[isoDate]);
    return 0;
  }

  const chartData = useMemo(
    () => days.map(iso => ({ value: minutesForDay(iso) })),
    [days, windows, entriesMap]
  );

  const [open, setOpen] = useState(false);
  const [startH, setStartH] = useState(pad2(parseHHMM(winForDay.startHHMM).h));
  const [startM, setStartM] = useState(pad2(parseHHMM(winForDay.startHHMM).m));
  const [endH,   setEndH]   = useState(pad2(parseHHMM(winForDay.endHHMM).h));
  const [endM,   setEndM]   = useState(pad2(parseHHMM(winForDay.endHHMM).m));

  useEffect(() => {
    const S = parseHHMM(winForDay.startHHMM);
    const E = parseHHMM(winForDay.endHHMM);
    setStartH(pad2(S.h)); setStartM(pad2(S.m));
    setEndH(pad2(E.h));   setEndM(pad2(E.m));
  }, [selectedDay, winForDay.startHHMM, winForDay.endHHMM]);

  function saveWindow() {
    const S = { h: clampRange(+startH || 0, 0, 23), m: clampRange(+startM || 0, 0, 59) };
    const E = { h: clampRange(+endH   || 0, 0, 23), m: clampRange(+endM   || 0, 0, 59) };
    const startHHMM = `${pad2(S.h)}:${pad2(S.m)}`;
    const endHHMM   = `${pad2(E.h)}:${pad2(E.m)}`;
    d(setSleepWindow(selectedDay, startHHMM, endHHMM));
    d(addSleep(selectedDay, diffHours(S, E)));
    setOpen(false);
  }

  const [phasesOpen, setPhasesOpen] = useState(false);
  const phases = useMemo(() => {
    const S = parseHHMM(winForDay.startHHMM);
    const E = parseHHMM(winForDay.endHHMM);
    const start = new Date(`${selectedDay}T${pad2(S.h)}:${pad2(S.m)}:00`);
    let end     = new Date(`${selectedDay}T${pad2(E.h)}:${pad2(E.m)}:00`);
    if (end <= start) end = new Date(end.getTime() + 24 * 60 * 60 * 1000);

    const items = [];
    const labels = ['Легкий', 'Глибокий', 'REM'];
    const colors = { 'Легкий': '#f59e0b', 'Глибокий': '#ef4444', 'REM': '#06b6d4' };
    let t = start.getTime(), i = 0;
    while (t < end.getTime()) {
      const to = Math.min(t + 30 * 60000, end.getTime());
      const label = labels[i % 3];
      items.push({ from: new Date(t), to: new Date(to), label, color: colors[label] });
      t = to; i++;
    }
    return items;
  }, [selectedDay, winForDay.startHHMM, winForDay.endHHMM]);

  const fade1 = useRef(new Animated.Value(0)).current;
  const fade2 = useRef(new Animated.Value(0)).current;
  const fade3 = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.stagger(120, [
      Animated.timing(fade1, { toValue: 1, duration: 420, useNativeDriver: true }),
      Animated.timing(fade2, { toValue: 1, duration: 420, useNativeDriver: true }),
      Animated.timing(fade3, { toValue: 1, duration: 420, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <View style={s.screen}>
      <View style={s.blobs}>
        <View style={[s.blob, { top: -60, left: -50, width: 200, height: 200, backgroundColor: C.accentTeal, opacity: 0.15 }]} />
        <View style={[s.blob, { bottom: -70, right: -40, width: 260, height: 260, backgroundColor: C.accentPeach, opacity: 0.18 }]} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
          <Text style={s.title}></Text>

          <DateStrip
            selectedISO={selectedDay}
            onSelect={setSelectedDay}
            daysBefore={3}
            daysAfter={3}
            variant="dark"
          />


          <Animated.View
            style={[
              s.card, s.cardOlive,
              { opacity: fade1, transform: [{ translateY: fade1.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }
            ]}
          >
            <View style={[s.accentCircle, { backgroundColor: C.accentLime }]} />
            <View style={s.rowBetween}>
              <Text style={s.cardTitle}>Sleep window</Text>
              <Ionicons name="time" size={18} color={C.accentLime} />
            </View>
            <Text style={s.timeLight}>
              {winForDay.startHHMM} → {winForDay.endHHMM}
            </Text>
            <Text style={s.subLight}>tap to set bedtime & wake time</Text>
            <View style={s.cardActions}>
              <Pressable style={[s.pillBtn, { backgroundColor: C.accentLime }]} onPress={() => setOpen(true)}>
                <Text style={[s.pillBtnText, { color: '#132112' }]}>Edit</Text>
              </Pressable>
            </View>
          </Animated.View>


          <Animated.View
            style={[
              s.card, s.cardOlive,
              { opacity: fade2, transform: [{ translateY: fade2.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }
            ]}
          >
            <View style={[s.accentCircle, { backgroundColor: C.accentTeal, right: 14 }]} />
            <Text style={s.cardTitle}>Sleep Regularity</Text>
            <BarChart data={chartData} max={720} barColor={C.bar} valueColor={C.textLight} />
          </Animated.View>


          <Animated.View
            style={[
              s.card, s.cardOlive,
              { opacity: fade3, transform: [{ translateY: fade3.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }
            ]}
          >
            <View style={[s.accentCircle, { backgroundColor: C.accentPeach, top: 10 }]} />
            <View style={s.rowBetween}>
              <Text style={s.cardTitle}>Deep quality</Text>
              <Text style={s.badge}>Zz</Text>
            </View>
            <Text style={s.subLight}>tap to view phases</Text>
            <View style={s.cardActions}>
              <Pressable style={[s.pillBtn, { backgroundColor: C.accentPeach }]} onPress={() => setPhasesOpen(true)}>
                <Text style={[s.pillBtnText, { color: '#3A2A22' }]}>Open</Text>
              </Pressable>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>


      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={s.modalOverlay}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>Set sleep window ({selectedDay})</Text>

            <View style={{ gap: 10 }}>
              <Text style={s.modalLabel}>Я засинаю о</Text>
              <View style={s.hhmm}>
                <TextInput style={s.hhmmInput} keyboardType="numeric" value={startH} onChangeText={setStartH} maxLength={2} />
                <Text style={s.colon}>:</Text>
                <TextInput style={s.hhmmInput} keyboardType="numeric" value={startM} onChangeText={setStartM} maxLength={2} />
              </View>

              <Text style={[s.modalLabel, { marginTop: 8 }]}>Маю прокинутися о</Text>
              <View style={s.hhmm}>
                <TextInput style={s.hhmmInput} keyboardType="numeric" value={endH} onChangeText={setEndH} maxLength={2} />
                <Text style={s.colon}>:</Text>
                <TextInput style={s.hhmmInput} keyboardType="numeric" value={endM} onChangeText={setEndM} maxLength={2} />
              </View>
            </View>

            <View style={s.modalBtns}>
              <Pressable onPress={() => setOpen(false)} style={[s.btn, { backgroundColor: '#E5E7EB' }]}>
                <Text style={s.btnTextDark}>Cancel</Text>
              </Pressable>
              <Pressable onPress={saveWindow} style={[s.btn, { backgroundColor: C.accentLime }]}>
                <Text style={s.btnTextDark}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>


      <PhasesModal
        visible={phasesOpen}
        onClose={() => setPhasesOpen(false)}
        phases={phases}
        day={selectedDay}
      />
    </View>
  );
}


function PhasesModal({ visible, onClose, phases, day }) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={s.modalOverlay}>
        <View style={s.modalCardWide}>
          <Text style={s.modalTitle}>Фази сну ({day})</Text>
          <View style={s.timeline}>
            {phases.map((p, i) => (
              <View key={i} style={s.phaseRow}>
                <View style={[s.phaseDot, { backgroundColor: p.color }]} />
                <Text style={s.phaseText}>
                  {p.from.toTimeString().slice(0, 5)} — {p.to.toTimeString().slice(0, 5)} · {p.label}
                </Text>
              </View>
            ))}
          </View>
          <Pressable onPress={onClose} style={[s.btn, { alignSelf: 'flex-end', backgroundColor: C.accentLime }]}>
            <Text style={s.btnTextDark}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}


const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },

  blobs: { position: 'absolute', inset: 0 },
  blob: { position: 'absolute', borderRadius: 9999 },

  container: { padding: 20, paddingBottom: 28, gap: 14 },

  title: { fontSize: 30, fontWeight: '900', color: '#20301F', marginBottom: 4 },

  card: {
    borderRadius: 24,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
    overflow: 'hidden',
  },
  cardOlive: { backgroundColor: C.olive650 },

  accentCircle: {
    position: 'absolute',
    width: 120, height: 120, borderRadius: 999,
    opacity: 0.18, right: -20, bottom: -20,
  },

  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { color: C.textLight, fontWeight: '900', marginBottom: 6, fontSize: 15, letterSpacing: 0.2 },
  subLight: { color: C.textSub, fontSize: 12 },
  timeLight: { fontSize: 28, fontWeight: '900', color: C.textLight },

  cardActions: { flexDirection: 'row', gap: 8, marginTop: 12 },
  pillBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999 },
  pillBtnText: { fontWeight: '900' },

  badge: {
    backgroundColor: '#FCE7F3', color: '#9f1239',
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, fontWeight: '800'
  },


  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalCard: { backgroundColor: '#fff', width: '100%', maxWidth: 380, borderRadius: 16, padding: 16, gap: 12 },
  modalCardWide: { backgroundColor: '#fff', width: '100%', maxWidth: 440, borderRadius: 16, padding: 16, gap: 12 },
  modalTitle: { fontSize: 16, fontWeight: '800', color: '#1f2937' },
  modalLabel: { color: '#374151' },
  hhmm: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  hhmmInput: { width: 72, textAlign: 'center', backgroundColor: '#F3F4F6', borderRadius: 12, paddingVertical: 10, fontSize: 22, fontWeight: '700', color: '#1f2937' },
  colon: { fontSize: 24, fontWeight: '700', color: '#1f2937' },
  modalBtns: { flexDirection: 'row', gap: 10, justifyContent: 'flex-end', marginTop: 8 },
  btn: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12 },
  btnTextDark: { color: '#0f172a', fontWeight: '800' },

 
  timeline: { gap: 8, marginTop: 4 },
  phaseRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  phaseDot: { width: 10, height: 10, borderRadius: 999 },
  phaseText: { color: '#111827' },
});
