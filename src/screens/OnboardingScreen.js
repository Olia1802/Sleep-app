import React, { useMemo, useState } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, StatusBar, Alert
} from 'react-native';
import { useDispatch } from 'react-redux';
import { calcWaterMl, updateAndRecalc } from '../store/profileSlice';

function calcSleepTargetH(age) {
  if (!age && age !== 0) return 8;
  if (age <= 13) return 10;
  if (age <= 17) return 9;
  if (age <= 64) return 8;
  return 7.5;
}

export default function OnboardingScreen({ navigation }) {
  const d = useDispatch();

  const [gender, setGender] = useState('female');
  const [age, setAge]       = useState('');
  const [weight, setWeight] = useState('');

  const ageNum    = Number(age)    || 0;
  const weightNum = Number(weight) || 0;

  const suggestedWaterMl = useMemo(
    () => calcWaterMl({ weight: weightNum, age: ageNum, gender }),
    [weightNum, ageNum, gender]
  );
  const sleepTarget = useMemo(() => calcSleepTargetH(ageNum), [ageNum]);

  function onContinue() {
    if (!gender) { Alert.alert('Заповніть', 'Оберіть стать'); return; }
    if (!ageNum || ageNum < 6 || ageNum > 100) { Alert.alert('Заповніть', 'Вкажіть реальний вік (6–100)'); return; }
    if (!weightNum || weightNum < 20 || weightNum > 300) { Alert.alert('Заповніть', 'Вкажіть реальну вагу (20–300 кг)'); return; }

    d(updateAndRecalc({
      gender,
      age: ageNum,
      weight: weightNum,
      avgSleepTargetH: sleepTarget,
    }));

    navigation.replace('Main');
  }

  return (
    <View style={s.screen}>
      <StatusBar barStyle="dark-content" />
      <View style={s.bg}>
        <View style={[s.blob, { top: -60, left: -40, width: 180, height: 180, backgroundColor: '#E9F0FF' }]} />
        <View style={[s.blob, { bottom: -50, right: -30, width: 220, height: 220, backgroundColor: '#E6FFE8' }]} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{flex:1}}>
        <ScrollView contentContainerStyle={s.center} keyboardShouldPersistTaps="handled">
          <View style={s.panel}>
            <Text style={s.brand}>sleepy</Text>
            <Text style={s.subtitle}>Welcome to your calm space</Text>

            <Text style={s.label}>Стать</Text>
            <View style={s.row}>
              <Pill label="Жінка"   active={gender==='female'} onPress={()=>setGender('female')} />
              <Pill label="Чоловік" active={gender==='male'}   onPress={()=>setGender('male')} />
            </View>

            <Text style={s.label}>Вік</Text>
            <TextInput
              placeholder="років"
              keyboardType="numeric"
              value={age}
              onChangeText={setAge}
              style={s.input}
              placeholderTextColor="#94a3b8"
            />

            <Text style={s.label}>Вага (кг)</Text>
            <TextInput
              placeholder="кг"
              keyboardType="numeric"
              value={weight}
              onChangeText={setWeight}
              style={s.input}
              placeholderTextColor="#94a3b8"
            />

            <View style={s.summary}>
              <SummaryChip title="Вода/день" value={`${suggestedWaterMl} мл`} />
              <SummaryChip title="Сон" value={`${sleepTarget} год`} />
            </View>

            <Pressable onPress={onContinue} style={({pressed}) => [s.cta, pressed && {opacity:0.9}]}>
              <Text style={s.ctaText}>ПРОДОВЖИТИ</Text>
            </Pressable>

            <Text style={s.disclaimer}>Результати орієнтовні та не є медичною рекомендацією.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function Pill({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[s.pill, active && s.pillActive]}>
      <Text style={[s.pillText, active && s.pillTextActive]}>{label}</Text>
    </Pressable>
  );
}
function SummaryChip({ title, value }) {
  return (
    <View style={s.chip}>
      <Text style={s.chipTitle}>{title}</Text>
      <Text style={s.chipValue}>{value}</Text>
    </View>
  );
}

const PALETTE = {
  bg:    '#F4F7FB',
  panel: '#32392B',
  accent:'#D9FF8B',
  input: '#FFFFFF',
};

const s = StyleSheet.create({
  screen:{ flex:1, backgroundColor: PALETTE.bg },
  bg:{ position:'absolute', inset:0 },
  blob:{ position:'absolute', borderRadius:9999, opacity:0.7 },
  center:{ flexGrow:1, alignItems:'center', justifyContent:'center', padding:20 },
  panel:{ width:'100%', maxWidth:420, backgroundColor: PALETTE.panel, borderRadius:40, padding:24,
    shadowColor:'#000', shadowOpacity:0.15, shadowRadius:16, elevation:6 },
  brand:{ fontSize:40, fontWeight:'800', color:'#ECFDF5', textAlign:'center', marginTop:6 },
  subtitle:{ fontSize:14, color:'#CFE3D3', textAlign:'center', marginBottom:18 },
  label:{ color:'#DDE8E0', marginTop:8, marginBottom:6, fontSize:13 },
  row:{ flexDirection:'row', gap:10 },
  pill:{ paddingVertical:10, paddingHorizontal:16, borderRadius:999, backgroundColor:'#556047' },
  pillActive:{ backgroundColor: PALETTE.accent },
  pillText:{ color:'#E2E8F0', fontWeight:'600' },
  pillTextActive:{ color:'#0f172a' },
  input:{ backgroundColor: PALETTE.input, color:'#0f172a', padding:14, borderRadius:16 },
  summary:{ flexDirection:'row', gap:10, marginTop:14, marginBottom:8 },
  chip:{ flex:1, backgroundColor:'#4B5240', borderRadius:16, padding:12 },
  chipTitle:{ color:'#BFD6C5', fontSize:12 },
  chipValue:{ color:'#ECFDF5', fontWeight:'800', fontSize:18, marginTop:4 },
  cta:{ marginTop:12, backgroundColor: PALETTE.accent, borderRadius:999, paddingVertical:14, alignItems:'center' },
  ctaText:{ color:'#0f172a', fontWeight:'800', letterSpacing:0.5 },
  disclaimer:{ color:'#9FB2A6', fontSize:11, textAlign:'center', marginTop:10 },
});
