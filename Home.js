import React from 'react';
import { View, Text, ScrollView, FlatList, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons as I } from '@expo/vector-icons';
import { useApp, TOP, day, sh } from './theme';
import { GEN } from './i18n';
import { Cover, BookCard, Bar, Head, Btn } from './components';
import { FadeUp, Press } from './anim';

const Row = ({ title, list, delay }) => {
  if (!list.length) return null;
  return (
    <FadeUp delay={delay}>
      <Head title={title} />
      <FlatList horizontal data={list} keyExtractor={(b) => b.id} showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20 }} renderItem={({ item }) => <BookCard b={item} />} />
    </FadeUp>
  );
};

export default function Home() {
  const { C, t, s, books, stats, ld, err, load, go } = useApp();
  const last = books.find((b) => b.id === s.last);
  const mins = Math.round((s.secs[day()] || 0) / 60);
  const fire = s.streak.last === day() || s.streak.last === day(1) ? s.streak.count : 0;
  const top = books.filter((b) => stats[b.id]).sort((a, b) => stats[b.id].avg - stats[a.id].avg).slice(0, 10);
  const p = last ? s.prog[last.id] || 0 : 0;

  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
      <FadeUp delay={0}>
        <View style={{ paddingTop: TOP, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <LinearGradient colors={['#2A8A70', '#0F3D31']} style={{ width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' }}>
              <I name="headset" size={22} color="#fff" />
            </LinearGradient>
            <View style={{ marginLeft: 12 }}>
              <Text style={{ fontSize: 22, fontWeight: '800', color: C.text }}>Tingla<Text style={{ color: C.gold }}>Cast</Text></Text>
              <Text style={{ fontSize: 11, color: C.sub, marginTop: -2 }}>{t.tag}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18 }}>
            <I name="flame" size={18} color={fire ? '#F2842B' : C.sub} />
            <Text style={{ fontWeight: '800', color: C.text, marginLeft: 4 }}>{fire}</Text>
          </View>
        </View>
      </FadeUp>

      {last ? (
        <FadeUp delay={110}>
          <Press onPress={() => go({ k: 'read', id: last.id })} scale={0.98} style={{ marginHorizontal: 20, marginTop: 22 }}>
            <LinearGradient colors={['#0F3D31', '#1F6F5C']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[{ borderRadius: 28, padding: 18, flexDirection: 'row' }, sh(10)]}>
              <Cover b={last} w={92} h={132} r={12} />
              <View style={{ flex: 1, marginLeft: 16, justifyContent: 'space-between' }}>
                <View>
                  <Text style={{ color: '#F3D25A', fontWeight: '800', fontSize: 12, letterSpacing: 1 }}>{t.cont.toUpperCase()}</Text>
                  <Text numberOfLines={2} style={{ color: '#fff', fontSize: 19, fontWeight: '800', marginTop: 6 }}>{last.title}</Text>
                  <Text numberOfLines={1} style={{ color: '#CFE5DE', marginTop: 2 }}>{last.author}</Text>
                </View>
                <View>
                  <View style={{ height: 7, borderRadius: 4, backgroundColor: '#ffffff33', overflow: 'hidden' }}>
                    <View style={{ width: Math.round(p * 100) + '%', height: 7, backgroundColor: '#F3D25A' }} />
                  </View>
                  <Text style={{ color: '#CFE5DE', fontSize: 12, marginTop: 6 }}>{Math.round(p * 100)}%</Text>
                </View>
              </View>
            </LinearGradient>
          </Press>
        </FadeUp>
      ) : null}

      <FadeUp delay={200}>
        <View style={{ marginHorizontal: 20, marginTop: 16, backgroundColor: C.card, borderRadius: 22, padding: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
            <Text style={{ fontWeight: '800', color: C.text }}>{t.todayGoal}</Text>
            <Text style={{ fontWeight: '800', color: C.main }}>{Math.min(mins, s.goal)}/{s.goal} {t.minShort}</Text>
          </View>
          <Bar p={mins / s.goal} h={10} />
        </View>
      </FadeUp>

      {ld && !books.length ? <ActivityIndicator color={C.main} style={{ marginTop: 40 }} /> : null}
      {err && !books.length ? (
        <View style={{ padding: 30, alignItems: 'center' }}>
          <Text style={{ color: C.sub, textAlign: 'center', marginBottom: 14 }}>{t.errLoad}</Text>
          <Btn label={t.retry} onPress={load} style={{ width: 200 }} />
        </View>
      ) : null}

      <Row title={t.newB} list={books.slice(0, 10)} delay={300} />
      <Row title={t.topB} list={top} delay={400} />
      {s.interests.map((g, i) => (
        <Row key={g} title={t.gen[GEN.indexOf(g)] || g} list={books.filter((b) => b.category === g)} delay={500 + i * 100} />
      ))}
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}
