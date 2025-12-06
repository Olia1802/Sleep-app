import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import PropTypes from 'prop-types';

export default function BarChart({
  data, height = 120, max = 720,
  barColor = '#8B7CFB',
  valueColor = '#ECFDF5',
}) {
  if (!data || data.length === 0) return null;

  const m = Math.max(max, ...data.map(d => Number(d.value) || 0));
  const toHM = (mins) => {
    const mm = Math.max(0, Math.round(mins));
    const h = Math.floor(mm / 60);
    const m2 = mm % 60;
    return `${h}:${String(m2).padStart(2, '0')}`;
  };

  return (
    <View style={s.wrap}>
      <View style={[s.barsRow, { height }]}>
        {data.map((d, i) => {
          const v = Number(d.value) || 0;
          const hpx = (v / m) * height;
          return (
            <View key={i} style={s.barWrap}>
              <View style={[s.bar, { height: hpx, backgroundColor: barColor }]} />
              <Text style={[s.value, { color: valueColor }]}>{toHM(v)}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

BarChart.propTypes = {
  data: PropTypes.arrayOf(PropTypes.shape({ value: PropTypes.number })),
  height: PropTypes.number,
  max: PropTypes.number,
  barColor: PropTypes.string,
  valueColor: PropTypes.string,
};

const s = StyleSheet.create({
  wrap: { paddingTop: 8 },
  barsRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  barWrap: { alignItems: 'center', width: 40 },
  bar: { width: 24, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  value: { fontSize: 12, marginTop: 6, fontWeight: '700' },
});
