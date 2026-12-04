import React, { useEffect, useState } from 'react';
import { View, Text, Image, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, TextInput, Modal } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Pdf from 'react-native-pdf';

const URL = 'https://fyohvjcbxgbgtcovnzme.supabase.co';
const KEY = 'sb_publishable_8SVQnDWBGKkhRaEEsoUH1g_bF7ZQPdS';
const C = { bg: '#F5EFE6', card: '#FFFDF8', text: '#2B2A28', sub: '#7A746B', main: '#1F6F5C', gold: '#C9A227' };
const GOAL = 10;
const day = (ms = 0) => new Date(Date.now() - ms).toISOString().slice(0, 10);

export default function App() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [ready, setReady] = useState(false);
  const [s, setS] = useState({ fav: [], pos: {}, tot: {}, rate: {}, streak: { count: 0, last: '' }, day: { date: '', pages: 0 }, last: null });
  const [screen, setScreen] = useState('home');
  const [book, setBook] = useState(null);
  const [q, setQ] = useState('');
  const [rateOpen, setRateOpen] = useState(false);

  const load = async () => {
    setLoading(true); setErr('');
    try {
      const r = await fetch(URL + '/rest/v1/books?select=*&order=created_at.desc', { headers: { apikey: KEY } });
      if (!r.ok) throw new Error();
      setBooks(await r.json());
    } catch (e) { setErr("Kitoblarni yuklab bo'lmadi. Internetni tekshiring."); }
    setLoading(false);
  };

  useEffect(() => {
    AsyncStorage.getItem('tc').then(v => { if (v) setS(p => ({ ...p, ...JSON.parse(v) })); setReady(true); }).catch(() => setReady(true));
    load();
  }, []);
  useEffect(() => { if (ready) AsyncStorage.setItem('tc', JSON.stringify(s)).catch(() => {}); }, [s, ready]);

  const open = b => { setBook(b); setScreen('book'); };
  const toggleFav = id => setS(p => ({ ...p, fav: p.fav.includes(id) ? p.fav.filter(x => x !== id) : [...p.fav, id] }));
  const setRate = n => { setS(p => ({ ...p, rate: { ...p.rate, [book.id]: n } })); setRateOpen(false); };

  const onPage = (page, total) => {
    const t = day(), y = day(864e5), id = book.id;
    setS(p => {
      const st = { ...p, pos: { ...p.pos, [id]: page }, tot: { ...p.tot, [id]: total }, last: id };
      if (p.pos[id] !== page) {
        st.day = { date: t, pages: (p.day.date === t ? p.day.pages : 0) + 1 };
        if (p.streak.last !== t) st.streak = { last: t, count: p.streak.last === y ? p.streak.count + 1 : 1 };
      }
      return st;
    });
    if (total > 1 && page === total && !s.rate[id]) setRateOpen(true);
  };

  const Cover = ({ b, w, h }) => b.cover_url
    ? <Image source={{ uri: b.cover_url }} style={{ width: w, height: h, borderRadius: 12, backgroundColor: '#E6DDCF' }} />
    : <View style={{ width: w, height: h, borderRadius: 12, backgroundColor: C.main, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: h / 3 }}>📖</Text></View>;

  const Card = ({ b }) => (
    <TouchableOpacity style={st.card} onPress={() => open(b)}>
      <Cover b={b} w={130} h={180} />
      <Text style={st.cTitle} numberOfLines={2}>{b.title}</Text>
      <Text style={st.cAuth} numberOfLines={1}>{b.author}</Text>
      {s.tot[b.id] ? <Text style={st.pct}>{Math.round(((s.pos[b.id] || 1) / s.tot[b.id]) * 100)}% o'qilgan</Text> : null}
    </TouchableOpacity>
  );

  const Tabs = () => (
    <View style={st.tabs}>
      {[['home', '🏠 Bosh sahifa'], ['fav', '❤️ Sevimlilar']].map(([k, t]) => (
        <TouchableOpacity key={k} style={st.tab} onPress={() => setScreen(k)}>
          <Text style={[st.tabT, screen === k && { color: C.main, fontWeight: '700' }]}>{t}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  if (screen === 'read' && book) {
    return (
      <View style={st.root}>
        <StatusBar style="dark" />
        <View style={st.bar}>
          <TouchableOpacity onPress={() => setScreen('book')}><Text style={st.back}>← Orqaga</Text></TouchableOpacity>
          <Text style={st.barT} numberOfLines={1}>{book.title}</Text>
        </View>
        <Pdf source={{ uri: book.pdf_url, cache: true }} page={s.pos[book.id] || 1} onPageChanged={onPage} style={{ flex: 1, backgroundColor: '#EDE6D8' }} />
        <Modal visible={rateOpen} transparent animationType="fade">
          <View style={st.mBg}><View style={st.mBox}>
            <Text style={st.mT}>Kitobni tugatdingiz! 🎉</Text>
            <Text style={{ color: C.sub, marginBottom: 12 }}>Qanday baho berasiz?</Text>
            <View style={{ flexDirection: 'row' }}>
              {[1, 2, 3, 4, 5].map(n => <TouchableOpacity key={n} onPress={() => setRate(n)}><Text style={{ fontSize: 38, color: C.gold }}>☆</Text></TouchableOpacity>)}
            </View>
            <TouchableOpacity onPress={() => setRateOpen(false)}><Text style={{ color: C.sub, marginTop: 14 }}>Keyinroq</Text></TouchableOpacity>
          </View></View>
        </Modal>
      </View>
    );
  }

  if (screen === 'book' && book) {
    const r = s.rate[book.id] || 0, p = s.pos[book.id];
    return (
      <View style={st.root}>
        <StatusBar style="dark" />
        <View style={st.bar}><TouchableOpacity onPress={() => setScreen('home')}><Text style={st.back}>← Orqaga</Text></TouchableOpacity></View>
        <FlatList data={[1]} keyExtractor={() => 'x'} contentContainerStyle={{ alignItems: 'center', padding: 20 }} renderItem={() => (
          <View style={{ alignItems: 'center' }}>
            <Cover b={book} w={190} h={270} />
            <Text style={st.bTitle}>{book.title}</Text>
            <Text style={st.cAuth}>{book.author}</Text>
            <Text style={{ fontSize: 26, color: C.gold, marginVertical: 8 }}>{'★'.repeat(r) + '☆'.repeat(5 - r)}</Text>
            <TouchableOpacity style={st.btn} onPress={() => setScreen('read')}>
              <Text style={st.btnT}>{p ? `Davom ettirish (${p}-bet)` : "O'qishni boshlash"}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[st.btn, { backgroundColor: C.card, borderWidth: 1, borderColor: C.main }]} onPress={() => toggleFav(book.id)}>
              <Text style={[st.btnT, { color: C.main }]}>{s.fav.includes(book.id) ? "❤️ Sevimlilardan olib tashlash" : "🤍 Sevimlilarga qo'shish"}</Text>
            </TouchableOpacity>
            {book.description ? <Text style={st.desc}>{book.description}</Text> : null}
          </View>
        )} />
      </View>
    );
  }

  const list = (screen === 'fav' ? books.filter(b => s.fav.includes(b.id)) : books)
    .filter(b => (b.title + ' ' + (b.author || '')).toLowerCase().includes(q.toLowerCase()));
  const lastBook = books.find(b => b.id === s.last);
  const pages = s.day.date === day() ? s.day.pages : 0;
  const fire = s.streak.last === day() || s.streak.last === day(864e5) ? s.streak.count : 0;

  return (
    <View style={st.root}>
      <StatusBar style="dark" />
      <FlatList
        data={list} numColumns={2} keyExtractor={b => b.id}
        columnWrapperStyle={{ justifyContent: 'space-around' }}
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => <Card b={item} />}
        ListHeaderComponent={screen === 'fav'
          ? <Text style={st.h1}>Sevimli kitoblar</Text>
          : <View style={{ padding: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={st.h1}>TinglaCast</Text>
              <View style={st.fire}><Text style={{ fontWeight: '700', color: C.main }}>🔥 {fire} kun</Text></View>
            </View>
            <View style={st.goal}>
              <Text style={{ color: C.text, fontWeight: '600' }}>Bugungi maqsad: {Math.min(pages, GOAL)}/{GOAL} bet</Text>
              <View style={st.track}><View style={[st.fill, { width: Math.min(100, (pages / GOAL) * 100) + '%' }]} /></View>
            </View>
            {lastBook ? <TouchableOpacity style={st.cont} onPress={() => open(lastBook)}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>📖 Davom ettirish: {lastBook.title}</Text>
            </TouchableOpacity> : null}
            <TextInput style={st.search} placeholder="Kitob yoki muallif qidiring..." placeholderTextColor={C.sub} value={q} onChangeText={setQ} />
          </View>}
        ListEmptyComponent={loading ? <ActivityIndicator color={C.main} style={{ marginTop: 40 }} />
          : <View style={{ padding: 30, alignItems: 'center' }}>
            <Text style={{ color: C.sub, textAlign: 'center' }}>{err || (screen === 'fav' ? "Hali sevimli kitob yo'q ❤️" : 'Kitob topilmadi')}</Text>
            {err ? <TouchableOpacity style={[st.btn, { width: 160 }]} onPress={load}><Text style={st.btnT}>Qayta urinish</Text></TouchableOpacity> : null}
          </View>}
      />
      <Tabs />
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg, paddingTop: 40 },
  h1: { fontSize: 28, fontWeight: '800', color: C.text, padding: 4 },
  fire: { backgroundColor: '#E3F0EC', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  goal: { backgroundColor: C.card, borderRadius: 16, padding: 14, marginTop: 12 },
  track: { height: 10, backgroundColor: '#E6DDCF', borderRadius: 6, marginTop: 8, overflow: 'hidden' },
  fill: { height: 10, backgroundColor: C.gold, borderRadius: 6 },
  cont: { backgroundColor: C.main, borderRadius: 16, padding: 16, marginTop: 12 },
  search: { backgroundColor: C.card, borderRadius: 14, padding: 12, marginTop: 12, color: C.text },
  card: { width: '46%', marginTop: 16, alignItems: 'center' },
  cTitle: { fontWeight: '700', color: C.text, marginTop: 8, textAlign: 'center' },
  cAuth: { color: C.sub, fontSize: 13, textAlign: 'center' },
  pct: { color: C.main, fontSize: 12, marginTop: 2 },
  tabs: { flexDirection: 'row', backgroundColor: C.card, borderTopWidth: 1, borderColor: '#E6DDCF' },
  tab: { flex: 1, padding: 16, alignItems: 'center' },
  tabT: { color: C.sub },
  bar: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: C.card },
  back: { color: C.main, fontWeight: '700', marginRight: 14 },
  barT: { flex: 1, color: C.text, fontWeight: '600' },
  bTitle: { fontSize: 24, fontWeight: '800', color: C.text, textAlign: 'center', marginTop: 16 },
  btn: { backgroundColor: C.main, borderRadius: 14, padding: 15, marginTop: 12, width: 300, alignItems: 'center' },
  btnT: { color: '#fff', fontWeight: '700' },
  desc: { color: C.text, lineHeight: 22, marginTop: 20 },
  mBg: { flex: 1, backgroundColor: '#0008', alignItems: 'center', justifyContent: 'center' },
  mBox: { backgroundColor: C.card, borderRadius: 20, padding: 24, alignItems: 'center' },
  mT: { fontSize: 20, fontWeight: '800', color: C.text, marginBottom: 6 },
});
