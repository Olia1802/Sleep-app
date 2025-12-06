import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import PropTypes from 'prop-types';

export default function StatCard({ title, value, sub }) {
  return (
    <View style={s.card}>
      <Text style={s.title}>{title}</Text>
      <Text style={s.value}>{value}</Text>
      {sub ? <Text style={s.sub}>{sub}</Text> : null}
    </View>
  );
}
StatCard.propTypes = { title: PropTypes.string, value: PropTypes.string, sub: PropTypes.string };

const s = StyleSheet.create({
  card: { backgroundColor: 'white', padding: 16, borderRadius: 16, gap: 4, elevation: 2 },
  title: { fontSize: 14, color: '#64748b' },
  value: { fontSize: 20, fontWeight: 'bold', color: '#0f172a' },
  sub: { fontSize: 12, color: '#475569' },
});
