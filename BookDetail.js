import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons as I } from '@expo/vector-icons';
import { useApp, TOP, G, gi, sh, useKeyboard } from './theme';
import { GEN } from './i18n';
import { Cover, Stars, Btn } from './components';
import { getChapters, getReviews } from './api';

export default function BookDetail({ id }) {
  const { C, t, s, up, go, back, allBooks: books, stats, submitReview, toast } = useApp();
  const b = books.find((x) => x.id === id);
  const [chs, setChs] = useState(null);
  const [revs, setRevs] = useState(null);
  const [rt, setRt] = useState(s.rate[id] || 0);
  const [tx, setTx] = useState('');
  const [busy, setBusy] = useState(false);
  const kb = useKeyboard();
  const sv = useRef(null);
  const fy = useRef(0);

  const loadRevs = () => getReviews(id).then(setRevs).catch(() => setRevs([]));
  useEffect(() => {
    getChapters(id).then(setChs).catch(() => setChs([]));
    loadRevs();
  }, []);

  if (!b) return null;
  const st = stats[id];
  const p = s.prog[id] || 0;
  const fav = s.fav.includes(id);
  const pct = Math.round(p * 100);
  const gi2 = GEN.indexOf(b.category);

  const toggleFav = () => up((q) => ({ fav: q.fav.includes(id) ? q.fav.filter((x) => x !== id) : [...q.fav, id] }));
  const send = async () => {
    if (!s.session) { toast(t.loginToRev); go({ k: 'auth' }); return; }
    if (!rt) return;
    setBusy(true);
    const r = await submitReview(id, rt, tx.trim());
    setBusy(false);
    if (r === 'ok') { toast(t.sent); setTx(''); loadRevs(); }
  };

  const Stat = ({ icon, v, l }) => (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <I name={icon} size={16} color={C.gold} />
        <Text style={{ color: C.text, fontWeight: '800', fontSize: 17, marginLeft: 5 }}>{v}</Text>
      </View>
      <Text style={{ color: C.sub, fontSize: 12, marginTop: 3 }}>{l}</Text>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView ref={sv} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: kb }} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={G[gi(b.title)]} style={{ paddingTop: TOP, paddingBottom: 34, borderBottomLeftRadius: 36, borderBottomRightRadius: 36 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 14 }}>
            <TouchableOpacity onPress={back} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: '#ffffff30', alignItems: 'center', justifyContent: 'center' }}>
              <I name="chevron-back" size={22} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={toggleFav} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: '#ffffff30', alignItems: 'center', justifyContent: 'center' }}>
              <I name={fav ? 'heart' : 'heart-outline'} size={22} color={fav ? '#FF6B81' : '#fff'} />
            </TouchableOpacity>
          </View>
          <View style={{ alignItems: 'center', marginTop: 10 }}>
            <Cover b={b} w={168} h={240} r={16} />
          </View>
        </LinearGradient>

        <View style={{ paddingHorizontal: 22, marginTop: 22, alignItems: 'center' }}>
          <Text style={{ fontSize: 26, fontWeight: '800', color: C.text, textAlign: 'center' }}>{b.title}</Text>
          <Text style={{ fontSize: 16, color: C.sub, marginTop: 4 }}>{b.author}</Text>
        </View>

        <View style={[{ flexDirection: 'row', backgroundColor: C.card, borderRadius: 24, paddingVertical: 16, marginHorizontal: 20, marginTop: 20 }, sh(3)]}>
          <Stat icon="star" v={st ? st.avg : '–'} l={t.rating} />
          <View style={{ width: 1, backgroundColor: C.line }} />
          <Stat icon="list" v={chs ? (chs.length || 'PDF') : '…'} l={t.chapters} />
          <View style={{ width: 1, backgroundColor: C.line }} />
          <Stat icon="chatbubbles" v={st ? st.cnt : 0} l={t.reviews} />
        </View>

        <View style={{ paddingHorizontal: 20, marginTop: 18 }}>
          <Btn label={p > 0 && p < 1 ? t.resume + ' (' + pct + '%)' : t.start} icon="book" onPress={() => go({ k: 'read', id })} />
        </View>

        {b.category ? (
          <View style={{ flexDirection: 'row', paddingHorizontal: 20, marginTop: 18 }}>
            <View style={{ backgroundColor: C.soft, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 14 }}>
              <Text style={{ color: C.main, fontWeight: '800', fontSize: 13 }}>{gi2 >= 0 ? t.gen[gi2] : b.category}</Text>
            </View>
          </View>
        ) : null}

        {b.description ? <Text style={{ color: C.text, fontSize: 15, lineHeight: 24, paddingHorizontal: 20, marginTop: 16 }}>{b.description}</Text> : null}

        <Text style={{ fontSize: 20, fontWeight: '800', color: C.text, paddingHorizontal: 20, marginTop: 28 }}>{t.reviews}</Text>
        <View onLayout={(e) => { fy.current = e.nativeEvent.layout.y; }} style={{ backgroundColor: C.card, borderRadius: 24, padding: 18, marginHorizontal: 20, marginTop: 12 }}>
          <Text style={{ fontWeight: '800', color: C.text, marginBottom: 10 }}>{t.writeRev}</Text>
          <Stars v={rt} size={30} onPress={setRt} />
          <TextInput onFocus={() => setTimeout(() => sv.current && sv.current.scrollTo({ y: fy.current - 30, animated: true }), 300)} value={tx} onChangeText={setTx} placeholder={t.revPh} placeholderTextColor={C.sub} multiline style={{ minHeight: 70, marginTop: 12, padding: 14, borderRadius: 16, backgroundColor: C.bg, color: C.text, textAlignVertical: 'top' }} />
          <Btn label={t.send} onPress={send} busy={busy} disabled={!rt} style={{ marginTop: 12 }} />
        </View>

        <View style={{ paddingHorizontal: 20, marginTop: 12 }}>
          {revs && !revs.length ? <Text style={{ color: C.sub, textAlign: 'center', marginTop: 10 }}>{t.noRev}</Text> : null}
          {(revs || []).map((r) => (
            <View key={r.id} style={{ backgroundColor: C.card, borderRadius: 20, padding: 16, marginTop: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: C.main, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#fff', fontWeight: '800' }}>{(r.name || '?').charAt(0).toUpperCase()}</Text>
                </View>
                <View style={{ marginLeft: 12 }}>
                  <Text style={{ color: C.text, fontWeight: '800' }}>{r.name || '—'}</Text>
                  <Stars v={r.rating} size={13} />
                </View>
              </View>
              {r.body ? <Text style={{ color: C.text, lineHeight: 22, marginTop: 10 }}>{r.body}</Text> : null}
            </View>
          ))}
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}
