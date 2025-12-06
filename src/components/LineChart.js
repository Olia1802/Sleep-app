import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import PropTypes from 'prop-types';

export default function LineChart({
  data = [],
  target = 480,
  max = 720,
  height = 160,
  colorActual = '#2DE1C2',
  colorTarget = '#7C3AED',
  showDots = true,
  labels,
  breakOnZero = false,
}) {
  const [width, setWidth] = useState(0);

  const arr = Array.isArray(data) ? data : [];
  const scaleMax = Math.max(max, target);

  const y = (mins) => {
    const m = Math.max(0, Math.min(mins, scaleMax));
    return height - (m / scaleMax) * height;
  };

  const w = Math.max(1, width);
  const n = arr.length;
  const step = n > 1 ? w / (n - 1) : w;

  const pts = arr.map((v, i) => ({ x: i * step, y: y(v), v }));

  const segs = [];
  for (let i = 0; i < Math.max(0, n - 1); i++) {
    const a = pts[i], b = pts[i + 1];
    if (breakOnZero && (a.v === 0 || b.v === 0)) continue;

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    const ang = Math.atan2(dy, dx) * (180 / Math.PI);

    const cx = (a.x + b.x) / 2;
    const cy = (a.y + b.y) / 2;

    segs.push({ cx, cy, len, ang });
  }

  const targetY = y(target);

  return (
    <View
      style={[s.wrap, { height }]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >

      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { justifyContent: 'space-between' }]}>
        {[0, 1, 2, 3].map((r) => (<View key={r} style={s.gridRow} />))}
      </View>

      <View pointerEvents="none" style={[s.hline, { top: targetY, backgroundColor: colorTarget }]} />
      <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
        {segs.map((sg, idx) => (
          <View
            key={idx}
            style={[
              s.seg,
              {
                left: sg.cx - sg.len / 2,
                top: sg.cy - 1,
                width: sg.len,
                transform: [{ rotateZ: `${sg.ang}deg` }],
                backgroundColor: colorActual,
              },
            ]}
          />
        ))}
        {showDots && pts.map((p, i) => (
          <View key={`d${i}`} style={[s.dot, { left: p.x - 4, top: p.y - 4, backgroundColor: colorActual }]} />
        ))}
      </View>

      {Array.isArray(labels) && labels.length === arr.length && (
        <View style={s.labels}>
          {labels.map((t, i) => (
            <Text key={i} style={s.label}>{t}</Text>
          ))}
        </View>
      )}
    </View>
  );
}

LineChart.propTypes = {
  data: PropTypes.arrayOf(PropTypes.number),
  target: PropTypes.number,
  max: PropTypes.number,
  height: PropTypes.number,
  colorActual: PropTypes.string,
  colorTarget: PropTypes.string,
  showDots: PropTypes.bool,
  labels: PropTypes.arrayOf(PropTypes.string),
  breakOnZero: PropTypes.bool,
};

const s = StyleSheet.create({
  wrap: { width: '100%', position: 'relative' },
  gridRow: { height: 1, backgroundColor: 'rgba(255,255,255,0.08)' },
  hline: { position: 'absolute', left: 0, right: 0, height: 2, borderRadius: 2, opacity: 0.95 },
  seg: { position: 'absolute', height: 2, borderRadius: 2 },
  dot: { position: 'absolute', width: 8, height: 8, borderRadius: 999 },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  label: { fontSize: 11, color: '#9CA3AF' },
});
