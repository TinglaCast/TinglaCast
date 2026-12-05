import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons as I } from '@expo/vector-icons';
import { useApp, TOP, day } from './theme';
import { Chip } from './components';

const Tile = ({ icon, color, value, label }) => {
  const { C } = useApp();
  return (
    <View style={{ flex: 1, backgroundColor: C.card, borderRadius: 22, padding: 16, marginHorizontal: 5 }}>
      <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: color + '26', alignItems: 'center', justifyContent: 'center' }}>
        <I name={icon} size={20} color={color} />
      </View>
      <Text style={{ fontSize: 24, fontWeight: '800', color: C.text, marginTop: 12 }}>{value}</Text>
      <Text numberOfLines={1} style={{ color: C.sub, fontSize: 12, marginTop: 2 }}>{label}</Text>
    </View>
  );
};

export default function Stats() {
  const { C, t, s, up } = useApp();
  const total = Object.values(s.secs).reduce((a, b) => a + b, 0);
  const fire = s.streak.last === day() || s.streak.last === day(1) ? s.streak.count : 0;
  const days = [6, 5, 4, 3, 2, 1, 0].map((o) => {
    const d = new Date(Date.now() - o * 864e5);
    return { m: Math.round((s.secs[day(o)] || 0) / 60), w: t.wd[d.getDay()], today: o === 0 };
  });
  const mx = Math.max(10, ...days.map((d) => d.m));
  const ach = [
    [t.a1, 'book', s.done.length >= 1],
    [t.a2, 'flame', s.streak.count >= 7],
    [t.a3, 'time', total >= 6000],
    [t.a4, 'library', s.done.length >= 5],
    [t.a5, 'heart', s.fav.length >= 3],
  ];
  const fmt = (sec) => (sec >= 3600 ? Math.floor(sec / 3600) + ':' + String(Math.floor((sec % 3600) / 60)).padStart(2, '0') : Math.round(sec / 60) + ' ' + t.minShort);
  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
      <Text style={{ fontSize: 30, fontWeight: '800', color: C.text, paddingTop: TOP, paddingHorizontal: 20 }}>{t.statT}</Text>
      <View style={{ flexDirection: 'row', paddingHorizontal: 15, marginTop: 18 }}>
        <Tile icon="time" color="#2E9B80" value={fmt(total)} label={t.totalR} />
        <Tile icon="flame" color="#F2842B" value={fire + ' ' + t.daysShort} label={t.streak} />
      </View>
      <View style={{ flexDirection: 'row', paddingHorizontal: 15, marginTop: 10 }}>
        <Tile icon="checkmark-done" color="#3E6FB5" value={String(s.done.length)} label={t.booksDone} />
        <Tile icon="heart" color="#B04578" value={String(s.fav.length)} label={t.favs} />
      </View>

      <View style={{ marginHorizontal: 20, marginTop: 20, backgroundColor: C.card, borderRadius: 24, padding: 18 }}>
        <Text style={{ fontWeight: '800', color: C.text, fontSize: 16 }}>{t.last7}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 140, marginTop: 16 }}>
          {days.map((d, i) => (
            <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: 140 }}>
              <Text style={{ fontSize: 10, color: C.sub, marginBottom: 4 }}>{d.m || ''}</Text>
              <LinearGradient colors={d.today ? ['#E0B73A', '#C9A227'] : ['#2A8A70', '#1F6F5C']} style={{ width: 22, height: Math.max(6, (d.m / mx) * 96), borderRadius: 8, opacity: d.m ? 1 : 0.25 }} />
              <Text style={{ fontSize: 11, color: d.today ? C.text : C.sub, fontWeight: d.today ? '800' : '600', marginTop: 6 }}>{d.w}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={{ marginHorizontal: 20, marginTop: 16, backgroundColor: C.card, borderRadius: 24, padding: 18 }}>
        <Text style={{ fontWeight: '800', color: C.text, fontSize: 16, marginBottom: 12 }}>{t.dailyGoal}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {[10, 15, 30, 60].map((m) => <Chip key={m} label={m + ' ' + t.minShort} on={s.goal === m} onPress={() => up({ goal: m })} />)}
        </View>
      </View>

      <Text style={{ fontSize: 20, fontWeight: '800', color: C.text, paddingHorizontal: 20, marginTop: 26, marginBottom: 12 }}>{t.ach}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 15 }}>
        {ach.map(([l, ic, on]) => (
          <View key={l} style={{ width: '33.33%', padding: 5 }}>
            <View style={{ backgroundColor: C.card, borderRadius: 20, padding: 14, alignItems: 'center', opacity: on ? 1 : 0.45 }}>
              <LinearGradient colors={on ? ['#E0B73A', '#C9A227'] : [C.line, C.line]} style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' }}>
                <I name={on ? ic : 'lock-closed'} size={22} color={on ? '#fff' : C.sub} />
              </LinearGradient>
              <Text numberOfLines={2} style={{ color: C.text, fontSize: 11, fontWeight: '700', textAlign: 'center', marginTop: 8 }}>{l}</Text>
            </View>
          </View>
        ))}
      </View>
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}
