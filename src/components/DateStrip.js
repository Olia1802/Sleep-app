import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import PropTypes from 'prop-types';

function addDays(d, k){ const t=new Date(d); t.setDate(t.getDate()+k); return t; }
function iso(d){ return d.toISOString().slice(0,10); }
function wd(d){ return d.toLocaleDateString(undefined,{ weekday:'short' }); }
function dd(d){ return d.getDate(); }

export default function DateStrip({
  selectedISO,
  onSelect,
  daysBefore=3,
  daysAfter=3,
  variant='light',
}) {
  const base = selectedISO ? new Date(selectedISO) : new Date();
  const days = [];
  for (let k=-daysBefore; k<=daysAfter; k++) days.push(addDays(base, k));

  const st = variant === 'dark' ? darkStyles : lightStyles;

  return (
    <View style={st.row}>
      {days.map((d,i)=>{
        const active = iso(d) === selectedISO;
        return (
          <Pressable key={i} onPress={()=>onSelect(iso(d))} style={[st.pill, active && st.pillActive]}>
            <Text style={[st.day, active && st.dayActive]}>{String(dd(d)).padStart(2,'0')}</Text>
            <Text style={[st.wd, active && st.wdActive]}>{wd(d)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

DateStrip.propTypes = {
  selectedISO: PropTypes.string,
  onSelect: PropTypes.func.isRequired,
  daysBefore: PropTypes.number,
  daysAfter: PropTypes.number,
  variant: PropTypes.oneOf(['light','dark']),
};

const base = {
  row:{ flexDirection:'row', justifyContent:'space-between', marginBottom:12 },
  pill:{ alignItems:'center', paddingVertical:8, paddingHorizontal:12, borderRadius:16 },
  day:{ fontWeight:'700' },
  wd:{ fontSize:12 },
};

const lightStyles = StyleSheet.create({
  ...base,
  pill:{ ...base.pill, backgroundColor:'#EEF2FF' },
  pillActive:{ backgroundColor:'#4F46E5' },
  day:{ ...base.day, color:'#334155' },
  wd:{ ...base.wd, color:'#64748b' },
  dayActive:{ color:'#fff' },
  wdActive:{ color:'#E0E7FF' },
});

const darkStyles = StyleSheet.create({
  ...base,
  pill:{ ...base.pill, backgroundColor:'#4B5940' },
  pillActive:{ backgroundColor:'#D9FF8B' },
  day:{ ...base.day, color:'#DDE8E0' },
  wd:{ ...base.wd, color:'#A7B7AA' },
  dayActive:{ color:'#132112' },
  wdActive:{ color:'#2A3B23' },
});
