import React from 'react';
import { View, Button, StyleSheet } from 'react-native';
import PropTypes from 'prop-types';

export default function WaterQuickPad({ onAdd }) {
  return (
    <View style={s.row}>
      <Button title="+100 мл" onPress={() => onAdd(100)} />
      <Button title="+200 мл" onPress={() => onAdd(200)} />
      <Button title="+300 мл" onPress={() => onAdd(300)} />
    </View>
  );
}
WaterQuickPad.propTypes = { onAdd: PropTypes.func };

const s = StyleSheet.create({ row: { flexDirection: 'row', gap: 12, justifyContent: 'space-between', marginVertical: 8 } });
