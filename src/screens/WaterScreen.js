import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert, Animated, Easing } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { addWater } from '../store/waterSlice';
import { recalcWater, calcWaterMl } from '../store/profileSlice';

const C = {
  bg: '#EEF5EF',
  olive900: '#1F2818',
  olive800: '#27321F',
  olive700: '#2F3925',
  olive650: '#38442D',
  olive600: '#42503A',
  sub: '#B6C6B8',
  light: '#ECF5ED',
  lime: '#D9FF8B',
  teal: '#2DE1C2',
  blue: '#3B82F6',
  shadow: 'rgba(0,0,0,0.12)',
};

const todayISO = () => new Date().toISOString().slice(0, 10);

export default function WaterScreen() {
  const dispatch = useDispatch();
  const profile = useSelector(s => s.profile || {});
  const water = useSelector(s => s.water || { byDate: {} });

  useEffect(() => { dispatch(recalcWater()); }, [dispatch]);

  const date = todayISO();
  const consumed = water.byDate?.[date] || 0;

  let target = profile?.waterTargetMl;
  if (!Number.isFinite(target) || target <= 0) {
    const w = Number.isFinite(profile?.weight) ? profile.weight
            : Number.isFinite(profile?.weightKg) ? profile.weightKg : 60;
    const a = Number.isFinite(profile?.age) ? profile.age : 25;
    const g = profile?.gender || 'female';
    target = calcWaterMl({ weight: w, age: a, gender: g });
  }

  const pct = target > 0 ? Math.min(1, consumed / target) : 0;
  const percentText = Math.round((consumed / (target || 1)) * 100);
  const leftMl = Math.max(0, target - consumed);

  const fillAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fillAnim, { toValue: pct, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [pct]);


  const [bubbles] = useState(() =>
    Array.from({ length: 10 }).map((_, i) => ({
      x: 10 + (i * 8) + (i % 2 ? 4 : 0),
      size: 6 + (i % 3) * 4,
      delay: (i * 250) % 1800,
      dur: 2800 + (i % 4) * 600,
      key: `b${i}`,
      anim: new Animated.Value(0),
    }))
  );
  useEffect(() => {
    bubbles.forEach(b => {
      const loop = () => {
        b.anim.setValue(0);
        Animated.timing(b.anim, { toValue: 1, duration: b.dur, delay: b.delay, easing: Easing.linear, useNativeDriver: true })
          .start(() => loop());
      };
      loop();
    });
  }, [bubbles]);


  const reachedRef  = useRef(false);
  const over20Ref   = useRef(false);
  const over50Ref   = useRef(false);
  const over80Ref   = useRef(false);
  const over100Ref  = useRef(false);

  if (target > 0) {
    if (consumed < target)        reachedRef.current = false;
    if (consumed < target * 1.2)  over20Ref.current  = false;
    if (consumed < target * 1.5)  over50Ref.current  = false;
    if (consumed < target * 1.8)  over80Ref.current  = false;
    if (consumed < target * 2.0)  over100Ref.current = false;
  }

  function onAdd(amount) {
    if (target <= 0) return;
    const before = consumed, after = before + amount;
    const beforeR = before / target;
    const afterR  = after  / target;

    dispatch(addWater(amount, date));

    if (!over100Ref.current && beforeR < 2.0 && afterR >= 2.0) {
      over100Ref.current = true;
      Alert.alert('😅', 'Ти там живий? (+100% від норми)');
      return;
    }
    if (!over80Ref.current && beforeR < 1.8 && afterR >= 1.8) {
      over80Ref.current = true;
      Alert.alert('🐟', 'Не знали, що цим додатком користуються риби');
      return;
    }
    if (!over50Ref.current && beforeR < 1.5 && afterR >= 1.5) {
      over50Ref.current = true;
      const plus = Math.round((afterR - 1) * 100);
      Alert.alert('Бррррр 🫗', `Може, не треба водички більше? (+${plus}%).`);
      return;
    }
    if (!over20Ref.current && beforeR < 1.2 && afterR >= 1.2) {
      over20Ref.current = true;
      const plus = Math.round((afterR - 1) * 100);
      Alert.alert('Ого! 💦', `Бачу, сьогодні пити ти хочеш більше ніж завжди (+${plus}%).`);
      return;
    }
    if (!reachedRef.current && beforeR < 1 && afterR >= 1) {
      reachedRef.current = true;
      Alert.alert('Готово!', 'Норма виконана 💧');
    }
  }

  const TANK_H = 240;
  const fillHeight = fillAnim.interpolate({ inputRange:[0,1], outputRange:[0, TANK_H] });

  return (
    <View style={s.container}>
      <Text style={s.title}></Text>

      <View style={s.card}>
        <View style={s.header}>
          <View>
            <Text style={s.caption}>Сьогодні</Text>
            <Text style={s.total}>
              {consumed}
              <Text style={s.totalSub}> / {target} мл</Text>
            </Text>
          </View>


          <View style={s.ring}>
            <View style={s.ringInner}>
              <Ionicons name="water" size={12} color="#0F1A10" />
              <Text style={s.ringText}>{percentText}%</Text>
            </View>
          </View>
        </View>

        <View style={s.tankWrap}>
          <View style={[s.tank, { height: TANK_H }]}>
            <View style={s.glareTop} />
            <View style={s.glareSide} />
            {[...Array(4)].map((_, i) => <View key={i} style={s.gridLine} />)}
          </View>

          <Animated.View style={[s.fill, { height: fillHeight }]} />
          <View pointerEvents="none" style={s.tankStroke} />

          {bubbles.map(b => {
            const translateY = b.anim.interpolate({ inputRange:[0,1], outputRange:[0, -TANK_H] });
            const opacity = b.anim.interpolate({ inputRange:[0,0.6,1], outputRange:[0,0.8,0] });
            return (
              <Animated.View
                key={b.key}
                style={[
                  s.bubble,
                  { left: `${b.x}%`, width: b.size, height: b.size, transform:[{translateY}], opacity }
                ]}
              />
            );
          })}
        </View>


        <View style={s.miniRow}>
          <Chip icon="hourglass" label="Залишилось" value={`${leftMl} мл`} />
          <Chip icon="checkmark-circle" label="Ціль" value={`${target} мл`} />
        </View>


        <View style={s.row}>
          <Btn label="+100 мл" onPress={() => onAdd(100)} />
          <Btn label="+200 мл" onPress={() => onAdd(200)} />
          <Btn label="+300 мл" onPress={() => onAdd(300)} />
        </View>

        <Text style={s.hint}>Норма береться з профілю (стать/вік/вага). Змінюється у «Налаштуваннях».</Text>
      </View>
    </View>
  );
}


function Chip({ icon, label, value }) {
  return (
    <View style={s.chip}>
      <Ionicons name={icon} size={14} color={C.light} />
      <Text style={s.chipLabel}>{label}</Text>
      <View style={{ flex:1 }} />
      <Text style={s.chipValue}>{value}</Text>
    </View>
  );
}

function Btn({ label, onPress }) {
  return (
    <Pressable onPress={onPress} style={({pressed})=>[s.btn, pressed && {transform:[{scale:0.98}]}]}>
      <Ionicons name="water" size={16} color="#fff" />
      <Text style={s.btnText}>{label}</Text>
    </Pressable>
  );
}


const s = StyleSheet.create({
  container: { flex:1, backgroundColor:C.bg, padding:16 },
  title: { fontSize:28, fontWeight:'900', color:C.olive900, marginBottom:12 },

  card: {
    backgroundColor:C.olive650,
    borderRadius:26,
    padding:16,
    shadowColor:'#000', shadowOpacity:0.06, shadowRadius:10, elevation:2
  },

  header:{ flexDirection:'row', justifyContent:'space-between', alignItems:'center' },
  caption:{ color:C.sub, fontSize:12 },
  total:{ color:C.light, fontSize:34, fontWeight:'900', marginTop:2 },
  totalSub:{ color:C.sub, fontSize:18, fontWeight:'700' },

  ring:{
    width:66, height:34, borderRadius:18,
    backgroundColor:C.lime,
    justifyContent:'center', alignItems:'center',
    padding:2,
    shadowColor:C.shadow, shadowOpacity:0.6, shadowRadius:6, elevation:2
  },
  ringInner:{ flexDirection:'row', alignItems:'center', gap:6, backgroundColor:'rgba(0,0,0,0.06)', paddingHorizontal:10, paddingVertical:6, borderRadius:16 },
  ringText:{ color:'#0F1A10', fontWeight:'900', fontSize:12 },

  tankWrap:{ marginTop:14, marginBottom:12, position:'relative' },
  tank:{
    backgroundColor:C.olive700,
    borderRadius:22,
    overflow:'hidden',
    justifyContent:'space-between',
    paddingVertical:10,
  },
  glareTop:{ position:'absolute', left:0, right:0, top:0, height:10, backgroundColor:'rgba(255,255,255,0.06)' },
  glareSide:{ position:'absolute', right:6, top:16, bottom:16, width:6, backgroundColor:'rgba(255,255,255,0.05)', borderRadius:6 },

  gridLine:{ height:1, backgroundColor:'rgba(255,255,255,0.08)', marginHorizontal:10 },

  fill:{
    position:'absolute', left:0, right:0, bottom:0,
    backgroundColor: C.teal,
    borderBottomLeftRadius:22, borderBottomRightRadius:22, borderTopLeftRadius:22, borderTopRightRadius:22
  },
  tankStroke:{ position:'absolute', left:0, right:0, top:0, bottom:0, borderRadius:22, borderWidth:1, borderColor:'rgba(255,255,255,0.10)' },
  bubble:{ position:'absolute', bottom:8, backgroundColor:'rgba(255,255,255,0.65)', borderRadius:999 },

  miniRow:{ flexDirection:'row', gap:10, marginBottom:10 },
  chip:{
    flex:1, backgroundColor:'#2B3522', borderRadius:14, paddingVertical:10, paddingHorizontal:12,
    flexDirection:'row', alignItems:'center', gap:8
  },
  chipLabel:{ color:C.sub, fontSize:12, fontWeight:'600' },
  chipValue:{ color:C.light, fontSize:14, fontWeight:'900' },

  row:{ flexDirection:'row', gap:12, marginTop:4 },
  btn:{
    flex:1, backgroundColor:C.blue, borderRadius:14, paddingVertical:12,
    alignItems:'center', justifyContent:'center', flexDirection:'row', gap:8,
    shadowColor:'#000', shadowOpacity:0.12, shadowRadius:8, elevation:2
  },
  btnText:{ color:'#fff', fontWeight:'900' },

  hint:{ color:C.sub, fontSize:12, marginTop:12 },
});
