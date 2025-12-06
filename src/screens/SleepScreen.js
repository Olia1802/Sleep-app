import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, Pressable, Modal,
  TextInput, Animated, Platform
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { setSleepWindow, addSleep } from '../store/sleepSlice';

const C = {
  bg: '#EEF5EF',
  olive700: '#2F3925',
  olive650: '#38442D',
  olive600: '#42503A',
  light: '#ECF5ED',
  sub: '#B6C6B8',
  lime: '#D9FF8B',
  good: '#86EFAC',
  warn: '#FDE68A',
  bad:  '#FCA5A5',
};

const pad2 = n => String(n).padStart(2, '0');
const clamp = (v,min,max)=>Math.max(min,Math.min(max,v));
const parseHHMM = (s) => { const [h='0',m='0']=String(s||'').split(':'); return { h: clamp(+h||0,0,23), m: clamp(+m||0,0,59) }; };
const diffMins = (S,E) => {
  const a = S.h*60+S.m, b=E.h*60+E.m;
  return b>=a ? (b-a) : (24*60 - a + b);
};
const fmtHM = mins => {
  const h = Math.floor(mins/60), m = mins%60;
  return `${h}:${pad2(m)}`;
};
const todayISO = () => new Date().toISOString().slice(0,10);

export default function SleepScreen(){
  const dispatch = useDispatch();
  const sleep = useSelector(s=>s.sleep || { windows:{}, entries:[] });
  const goalH = useSelector(s=>s.profile?.sleepGoalHours) ?? 8;

  const items = useMemo(()=>{
    const list = [];
    const keys = Object.keys(sleep.windows);
    keys.forEach(k=>{
      const w = sleep.windows[k];
      const S = parseHHMM(w.startHHMM), E = parseHHMM(w.endHHMM);
      list.push({ dateISO:k, start:w.startHHMM, end:w.endHHMM, minutes: diffMins(S,E) });
    });
 
    sleep.entries.forEach(e=>{
      if(!sleep.windows[e.dateISO]) {
        const minutes = Math.round((Number(e.hours)||0)*60);
        list.push({ dateISO:e.dateISO, start:'—', end:'—', minutes });
      }
    });

    return list.sort((a,b)=>(a.dateISO<b.dateISO?1:-1));
  },[sleep]);

  const nights = items.length;
  const avgMin = useMemo(()=>{
    if(!items.length) return 0;
    const sum = items.reduce((acc,i)=>acc+i.minutes,0);
    return Math.round(sum/items.length);
  },[items]);


  const [editOpen, setEditOpen] = useState(false);
  const [editDate, setEditDate] = useState(todayISO());
  const [startH,setStartH]=useState('23'); const [startM,setStartM]=useState('00');
  const [endH,setEndH]=useState('07');     const [endM,setEndM]=useState('00');

  const openEdit = (row) => {
    setEditDate(row.dateISO);
    const S = parseHHMM(row.start || '23:00');
    const E = parseHHMM(row.end   || '07:00');
    setStartH(pad2(S.h)); setStartM(pad2(S.m));
    setEndH(pad2(E.h));   setEndM(pad2(E.m));
    setEditOpen(true);
  };
  const saveEdit = () => {
    const S = {h:clamp(+startH||0,0,23), m:clamp(+startM||0,0,59)};
    const E = {h:clamp(+endH||0,0,23),   m:clamp(+endM||0,0,59)};
    const startHHMM = `${pad2(S.h)}:${pad2(S.m)}`;
    const endHHMM   = `${pad2(E.h)}:${pad2(E.m)}`;
    dispatch(setSleepWindow(editDate, startHHMM, endHHMM));
    dispatch(addSleep(editDate, (diffMins(S,E)/60)));
    setEditOpen(false);
  };

  const fade = useRef(new Animated.Value(0)).current;
  useEffect(()=>{
    Animated.timing(fade,{toValue:1,duration:400,useNativeDriver:true}).start();
  },[]);

  return (
    <View style={s.screen}>
      <Animated.View style={{opacity:fade, transform:[{translateY:fade.interpolate({inputRange:[0,1],outputRange:[20,0]})}]}}>
        <Text style={s.title}></Text>


        <View style={s.statsRow}>
          <StatCard title="Ночей" value={`${nights}`} />
          <StatCard title="Середній час" value={fmtHM(avgMin)} />
        </View>


        <FlatList
          data={items}
          keyExtractor={(i)=>i.dateISO}
          contentContainerStyle={{paddingBottom:24}}
          renderItem={({item,index})=>(
            <SleepRow
              item={item}
              goalMin={Math.round((goalH||8)*60)}
              onEdit={()=>openEdit(item)}
              first={index===0}
            />
          )}
          ListEmptyComponent={
            <View style={{alignItems:'center', marginTop:40}}>
              <Text style={{color:C.olive650, opacity:0.7}}>Поки що немає записів</Text>
            </View>
          }
        />
      </Animated.View>


      <Modal transparent visible={editOpen} animationType="fade" onRequestClose={()=>setEditOpen(false)}>
        <View style={s.modalOverlay}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>Редагувати {editDate}</Text>

            <Text style={s.modalLabel}>Засинаю о</Text>
            <View style={s.hhmm}>
              <TextInput style={s.hhmmInput} keyboardType="numeric" value={startH} onChangeText={setStartH} maxLength={2}/>
              <Text style={s.colon}>:</Text>
              <TextInput style={s.hhmmInput} keyboardType="numeric" value={startM} onChangeText={setStartM} maxLength={2}/>
            </View>

            <Text style={[s.modalLabel,{marginTop:8}]}>Прокидаюся о</Text>
            <View style={s.hhmm}>
              <TextInput style={s.hhmmInput} keyboardType="numeric" value={endH} onChangeText={setEndH} maxLength={2}/>
              <Text style={s.colon}>:</Text>
              <TextInput style={s.hhmmInput} keyboardType="numeric" value={endM} onChangeText={setEndM} maxLength={2}/>
            </View>

            <View style={s.modalBtns}>
              <Pressable onPress={()=>setEditOpen(false)} style={[s.btn,{backgroundColor:'#E5E7EB'}]}>
                <Text style={s.btnDark}>Скасувати</Text>
              </Pressable>
              <Pressable onPress={saveEdit} style={[s.btn,{backgroundColor:C.lime}]}>
                <Text style={s.btnDark}>Зберегти</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}


function StatCard({ title, value }){
  return (
    <View style={s.statCard}>
      <Text style={s.statTitle}>{title}</Text>
      <Text style={s.statValue}>{value}</Text>
    </View>
  );
}

function SleepRow({ item, goalMin, onEdit, first }){
  const ratio = item.minutes / (goalMin || 480);
  const badgeColor = ratio >= 0.9 && ratio <= 1.1 ? C.good : (ratio >= 0.7 ? C.warn : C.bad);
  const dotColor   = ratio >= 0.9 && ratio <= 1.1 ? '#34D399' : (ratio >= 0.7 ? '#FACC15' : '#F87171');

  return (
    <View style={[s.rowCard, first && {marginTop:12}]}>
      <View style={s.rowLeft}>
        <View style={[s.dot,{backgroundColor:dotColor}]} />
        <View>
          <Text style={s.rowDate}>{item.dateISO}</Text>
          <Text style={s.rowSub}>
            {item.start}  →  {item.end}
          </Text>
        </View>
      </View>

      <View style={s.rowRight}>
        <View style={[s.badge, {backgroundColor:badgeColor}]}>
          <Text style={s.badgeTxt}>{fmtHM(item.minutes)}</Text>
        </View>
        <Pressable onPress={onEdit} style={s.editBtn}>
          <Ionicons name="create-outline" size={18} color={C.lime} />
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen:{ flex:1, backgroundColor:C.bg, paddingHorizontal:16, paddingTop:8 },

  title:{ fontSize:30, fontWeight:'900', color:'#20301F', marginBottom:8 },

  statsRow:{ flexDirection:'row', gap:12 },
  statCard:{
    flex:1, backgroundColor:C.olive650, borderRadius:18, padding:14,
    shadowColor:'#000', shadowOpacity:0.08, shadowRadius:10, elevation:3
  },
  statTitle:{ color:C.sub, fontWeight:'700' },
  statValue:{ color:C.light, fontSize:28, fontWeight:'900', marginTop:4 },

  rowCard:{
    backgroundColor:C.olive650, borderRadius:22, padding:14, marginTop:14,
    flexDirection:'row', justifyContent:'space-between', alignItems:'center',
    shadowColor:'#000', shadowOpacity:0.08, shadowRadius:10, elevation:3
  },
  rowLeft:{ flexDirection:'row', alignItems:'center', gap:12 },
  dot:{ width:10, height:10, borderRadius:5 },
  rowDate:{ color:C.light, fontWeight:'900', fontSize:16 },
  rowSub:{ color:C.sub, marginTop:2 },

  rowRight:{ flexDirection:'row', alignItems:'center', gap:10 },
  badge:{ paddingVertical:6, paddingHorizontal:10, borderRadius:10 },
  badgeTxt:{ color:'#0F172A', fontWeight:'900' },

  editBtn:{
    width:38, height:38, borderRadius:12, backgroundColor:C.olive700,
    alignItems:'center', justifyContent:'center', borderWidth:1, borderColor:'rgba(255,255,255,0.06)'
  },

 
  modalOverlay:{ flex:1, backgroundColor:'rgba(0,0,0,0.4)', justifyContent:'center', alignItems:'center', padding:20 },
  modalCard:{ backgroundColor:'#fff', width:'100%', maxWidth:420, borderRadius:16, padding:16, gap:12 },
  modalTitle:{ fontSize:16, fontWeight:'800', color:'#111827' },
  modalLabel:{ color:'#374151' },
  hhmm:{ flexDirection:'row', alignItems:'center', justifyContent:'center', gap:8 },
  hhmmInput:{ width:72, textAlign:'center', backgroundColor:'#F3F4F6', borderRadius:12, paddingVertical:10, fontSize:22, fontWeight:'700', color:'#1f2937' },
  colon:{ fontSize:24, fontWeight:'700', color:'#1f2937' },
  modalBtns:{ flexDirection:'row', gap:10, justifyContent:'flex-end', marginTop:8 },
  btn:{ paddingVertical:12, paddingHorizontal:16, borderRadius:12 },
  btnDark:{ color:'#0f172a', fontWeight:'800' },
});
