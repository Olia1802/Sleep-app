import React, { useEffect, useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, Pressable, ScrollView,
  KeyboardAvoidingView, Platform
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { updateAndRecalc, recalcWater, calcWaterMl } from '../store/profileSlice';

const C = {
  bg: '#F3F7F4',
  olive700: '#2F3925',
  olive650: '#38442D',
  textLight: '#ECF5ED',
  textSub: '#B6C6B8',
  lime: '#D9FF8B',
};

function toNumberSafe(txt) {
  if (txt == null) return 0;
  const normalized = String(txt).replace(',', '.');
  const n = parseFloat(normalized);
  return Number.isFinite(n) ? n : 0;
}

export default function SettingsScreen() {
  const dispatch = useDispatch();
  const prof = useSelector(s => s.profile);

  useEffect(() => { dispatch(recalcWater()); }, [dispatch]);

  const [gender, setGender] = useState(prof?.gender || 'female');
  const [age, setAge] = useState(String(prof?.age ?? 25));
  const [weight, setWeight] = useState(String(prof?.weight ?? prof?.weightKg ?? 60));

  const previewWaterMl = useMemo(() => calcWaterMl({
    gender,
    age: toNumberSafe(age),
    weight: toNumberSafe(weight),
  }), [gender, age, weight]);


  useEffect(() => {
    if (!prof) return;
    setGender(prof.gender ?? 'female');
    setAge(String(prof.age ?? 25));
    setWeight(String(prof.weight ?? prof.weightKg ?? 60));
  }, [prof]);

  function onSaveAndRecalc() {
    const w = toNumberSafe(weight);
    const a = toNumberSafe(age);
    dispatch(updateAndRecalc({
      gender,
      age: a,
      weight: w,
      weightKg: w,
    }));
  }

  const waterFromStore = prof?.waterTargetMl ?? previewWaterMl;
  const showPreviewLine = waterFromStore !== previewWaterMl;

  return (
    <KeyboardAvoidingView behavior={Platform.OS==='ios' ? 'padding' : undefined} style={{flex:1}}>
      <ScrollView contentContainerStyle={s.container}>
        <Text style={s.title}></Text>

        <View style={s.card}>
          <Text style={s.section}>Профіль</Text>

          <Text style={s.label}>Стать</Text>
          <View style={s.segment}>
            <Pressable
              onPress={()=>setGender('female')}
              style={[s.segmentBtn, gender==='female' && s.segmentActive]}
            >
              <Text style={[s.segmentTxt, gender==='female' && s.segmentTxtActive]}>Жінка</Text>
            </Pressable>
            <Pressable
              onPress={()=>setGender('male')}
              style={[s.segmentBtn, gender==='male' && s.segmentActive]}
            >
              <Text style={[s.segmentTxt, gender==='male' && s.segmentTxtActive]}>Чоловік</Text>
            </Pressable>
          </View>

          <Text style={s.label}>Вік</Text>
          <TextInput
            value={age} onChangeText={setAge} keyboardType="numeric"
            placeholder="років" style={s.input}
          />

          <Text style={s.label}>Вага (кг)</Text>
          <TextInput
            value={weight} onChangeText={setWeight} keyboardType="numeric"
            placeholder="кг" style={s.input}
          />

          {/* KPI картки */}
          <View style={s.row}>
            <View style={[s.infoCard,{flex:1}]}>
              <Text style={s.small}>Вода/день (збережено)</Text>
              <Text style={s.bigValue}>{waterFromStore} мл</Text>
              {showPreviewLine && (
                <Text style={s.small}>
                  за поточними полями буде: {previewWaterMl} мл
                </Text>
              )}
            </View>
            <View style={{width:10}} />
            <View style={[s.infoCard,{flex:1}]}>
              <Text style={s.small}>Ціль сну</Text>
              <Text style={s.bigValue}>{prof?.avgSleepTargetH ?? 8} год</Text>
              <Text style={s.small}>з онбордингу</Text>
            </View>
          </View>

          <Pressable style={[s.btn, {backgroundColor:C.lime, marginTop:14}]} onPress={onSaveAndRecalc}>
            <Ionicons name="checkmark" color="#0F1A10" size={18} />
            <Text style={[s.btnTextDark, {marginLeft:6}]}>Зберегти + перерахувати</Text>
          </Pressable>
        </View>

        <Text style={s.hint}>Порада: значення орієнтовні і не є медичною рекомендацією.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container:{ padding:16, backgroundColor:C.bg },
  title:{ fontSize:28, fontWeight:'900', color:'#20301F', marginBottom:12 },

  card:{ backgroundColor:'#38442D', borderRadius:22, padding:16, shadowColor:'#000', shadowOpacity:0.08, shadowRadius:8, elevation:2 },
  section:{ color:'#ECF5ED', fontWeight:'900', marginBottom:8, fontSize:16 },
  label:{ color:'#B6C6B8', marginTop:10, marginBottom:6, fontSize:12 },

  segment:{ flexDirection:'row', backgroundColor:'#2B3522', padding:4, borderRadius:999, gap:6 },
  segmentBtn:{ flex:1, paddingVertical:10, borderRadius:999, alignItems:'center' },
  segmentActive:{ backgroundColor:'#D9FF8B' },
  segmentTxt:{ color:'#ECF5ED', fontWeight:'700' },
  segmentTxtActive:{ color:'#0F1A10' },

  input:{ backgroundColor:'#F3F4F6', borderRadius:14, paddingVertical:12, paddingHorizontal:14, color:'#111827', fontSize:16 },

  row:{ flexDirection:'row', gap:10, marginTop:12 },
  infoCard:{ backgroundColor:'#2F3925', borderRadius:16, padding:12, justifyContent:'center' },
  small:{ color:'#B6C6B8', fontSize:12 },
  bigValue:{ color:'#ECF5ED', fontWeight:'900', fontSize:20 },

  btn:{ paddingVertical:12, borderRadius:14, alignItems:'center', flexDirection:'row', justifyContent:'center' },
  btnTextDark:{ color:'#0F1A10', fontWeight:'900' },

  hint:{ color:'#6B7B6D', textAlign:'center', marginTop:10 },
});
