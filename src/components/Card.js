import React from 'react';
import { View, StyleSheet } from 'react-native';
import PropTypes from 'prop-types';

export default function Card({ children, color = '#F1F5F9' }){
  return <View style={[s.card, { backgroundColor: color }]}>{children}</View>;
}
Card.propTypes = { children: PropTypes.node, color: PropTypes.string };

const s = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
});
