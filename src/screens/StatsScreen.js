import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import LineChart from '../components/LineChart';

const C = {
  bg: '#F3F7F4',
  card: '#2F3925',
  card2: '#38442D',
  textLight: '#ECF5ED',
  textSub: '#B6C6B8',
  purple: '#7C3AED',
  teal: '#2DE1C2',
  lime: '#D9FF8B',
};


const UA_MONTHS = [
  'Січень','Лютий','Березень','Квітень','Травень','Червень',
  'Липень','Серпень','Вересень','Жовтень','Листопад','Грудень'
];

function clamp(n,min,max){ return Math.max(min, Math.min(max, n)); }
function parseHHMM(s){ const [h='0',m='0']=String(s||'').split(':'); return {h:clamp(+h||0,0,23), m:clamp(+m||0,0,59)}; }
function diffMinutes(start, end){
  const a = start.h*60 + start.m, b = end.h*60 + end.m;
  return b>=a ? (b-a) : (24*60 - a + b);
}
function hoursToMinutes(h){ return Math.round((Number(h)||0)*60); }
const fmtHM = (mins) => {
  const sign = mins < 0 ? '-' : '';
  const m = Math.abs(Math.round(mins));
  const hh = Math.floor(m/60), mm = m%60;
  return `${sign}${hh}:${String(mm).padStart(2,'0')}`;
};
function daysInMonth(year, monthIndex){
  return new Date(year, monthIndex+1, 0).getDate();
}
function ymd(year, monthIndex, day){
  return `${year}-${String(monthIndex+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
}

export default function StatsScreen(){
  const profile = useSelector(s => s.profile || { avgSleepTargetH: 8 });
  const targetMin = Math.round((profile.avgSleepTargetH || 8) * 60);

  const sleep = useSelector(s => s.sleep || { entries: [], windows: {} });
  const { entries, windows } = sleep;
  const entriesMap = useMemo(
    () => Object.fromEntries((entries || []).map(e => [e.dateISO, Number(e.hours)||0])),
    [entries]
  );

 
  const now = new Date();
  const [selYear,  setSelYear]  = useState(now.getFullYear());
  const [selMonth, setSelMonth] = useState(now.getMonth());

  function prevMonth(){
    const d = new Date(selYear, selMonth, 1);
    d.setMonth(d.getMonth()-1);
    setSelYear(d.getFullYear()); setSelMonth(d.getMonth());
  }
  function nextMonth(){
    const d = new Date(selYear, selMonth, 1);
    d.setMonth(d.getMonth()+1);
    setSelYear(d.getFullYear()); setSelMonth(d.getMonth());
  }

  const { dataMin, labels, nonZeroValues } = useMemo(()=>{
    const days = daysInMonth(selYear, selMonth);
    const arr = [];
    const labelsAll = [];

    const tickEvery = Math.max(1, Math.ceil(days / 8));

    for (let d = 1; d <= days; d++){
      const iso = ymd(selYear, selMonth, d);
      const w = windows[iso];
      let mins = 0;
      if (w?.startHHMM && w?.endHHMM){
        const S = parseHHMM(w.startHHMM), E = parseHHMM(w.endHHMM);
        mins = Math.max(0, diffMinutes(S,E));
      } else if (iso in entriesMap){
        mins = hoursToMinutes(entriesMap[iso]);
      }
      arr.push(mins);
      labelsAll.push( (d % tickEvery === 0) ? String(d) : '' );
    }

    const nz = arr.filter(v => v > 0);
    return { dataMin: arr, labels: labelsAll, nonZeroValues: nz };
  }, [selYear, selMonth, windows, entriesMap]);


  const meanAbsDevMin = nonZeroValues.length
    ? Math.round(nonZeroValues.reduce((s,v)=>s + Math.abs(v - targetMin), 0) / nonZeroValues.length)
    : 0;

  return (
    <ScrollView contentContainerStyle={s.container}>
      <Text style={s.title}></Text>

 
      <View style={s.monthRow}>
        <Pressable onPress={prevMonth} style={s.monthBtn}>
          <Ionicons name="chevron-back" size={20} color="#20301F" />
        </Pressable>

        <Text style={s.monthTitle}>
          {UA_MONTHS[selMonth]} {selYear}
        </Text>

        <Pressable onPress={nextMonth} style={s.monthBtn}>
          <Ionicons name="chevron-forward" size={20} color="#20301F" />
        </Pressable>
      </View>


      <View style={s.card}>
        <Text style={s.cardTitle}>Сон за місяць</Text>
        <Text style={s.sub}>
          Фіолетова — норма ({profile.avgSleepTargetH ?? 8} год), бірюзова — фактичний сон
        </Text>

        <View style={{ marginTop: 12 }}>
          <LineChart
            data={dataMin}
            target={targetMin}
            max={720}
            height={220}
            colorActual={C.teal}
            colorTarget={C.purple}
            labels={labels}
            showDots
            breakOnZero={false}
          />
        </View>
      </View>


      <View style={s.card2}>
        <Text style={s.kpiLabel}>Середнє відхилення за місяць</Text>
        <Text style={s.kpiValue}>{fmtHM(meanAbsDevMin)}</Text>
        <Text style={s.kpiHint}>плюс/мінус від добової норми</Text>
      </View>
    </ScrollView>
  );
}


const s = StyleSheet.create({
  container: { padding: 16, backgroundColor: C.bg },
  title: { fontSize: 28, fontWeight: '900', color: '#20301F', marginBottom: 12 },

  monthRow:{
    flexDirection:'row', alignItems:'center', justifyContent:'space-between',
    marginBottom: 10,
  },
  monthBtn:{
    backgroundColor:'#E7EDE8', padding:8, borderRadius:12,
  },
  monthTitle:{ fontSize:18, fontWeight:'900', color:'#20301F' },

  card: { backgroundColor: C.card, borderRadius: 20, padding: 14, marginTop: 6, marginBottom: 12 },
  cardTitle: { color: C.textLight, fontWeight: '900', marginBottom: 4 },
  sub: { color: C.textSub, fontSize: 12 },

  card2: { backgroundColor: C.card2, borderRadius: 20, padding: 16, alignItems: 'center', gap: 4 },
  kpiLabel: { color: C.textSub, fontSize: 12 },
  kpiValue: { color: C.lime, fontSize: 28, fontWeight: '900' },
  kpiHint: { color: C.textSub, fontSize: 12 },
});
