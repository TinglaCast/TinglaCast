import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TouchableWithoutFeedback, Modal, TextInput, Switch, ActivityIndicator, Linking } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons as I } from '@expo/vector-icons';
import Pdf from 'react-native-pdf';
import { useApp, TOP, RT } from './theme';
import { getChapters, getChapter } from './api';
import { RateModal } from './components';

function PdfView({ book, id }) {
  const { C, t, s, up, back, track } = useApp();
  const [err, setErr] = useState(false);
  const [rate, setRate] = useState(false);
  const url = (book.pdf_url || '').trim().replace(/ /g, '%20');
  const saved = s.pos[id] && s.pos[id].pg ? s.pos[id].pg : 1;

  useEffect(() => {
    const i = setInterval(() => track(15), 15000);
    return () => clearInterval(i);
  }, []);

  const onPage = (page, total) => {
    up((q) => ({ pos: { ...q.pos, [id]: { pg: page } }, prog: { ...q.prog, [id]: total ? page / total : 0 }, last: id }));
    if (total > 1 && page === total && !s.done.includes(id)) {
      up((q) => ({ done: [...q.done, id] }));
      if (!s.rate[id]) setRate(true);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ paddingTop: TOP, paddingBottom: 10, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: C.card }}>
        <TouchableOpacity onPress={back} style={{ padding: 8 }}><I name="chevron-back" size={24} color={C.text} /></TouchableOpacity>
        <Text numberOfLines={1} style={{ flex: 1, color: C.text, fontWeight: '800', fontSize: 16 }}>{book.title}</Text>
        <TouchableOpacity onPress={() => Linking.openURL(url)} style={{ padding: 8 }}><I name="open-outline" size={22} color={C.text} /></TouchableOpacity>
      </View>
      {url ? <Pdf source={{ uri: url, cache: true }} page={saved} onPageChanged={onPage} onError={() => setErr(true)} style={{ flex: 1, backgroundColor: '#EDE6D8' }} /> : <Text style={{ color: C.sub, textAlign: 'center', marginTop: 60 }}>{t.noText}</Text>}
      {err ? (
        <View style={{ position: 'absolute', top: 140, left: 24, right: 24, backgroundColor: C.card, borderRadius: 20, padding: 20, alignItems: 'center' }}>
          <Text style={{ color: C.text, textAlign: 'center' }}>{t.pdfErr}</Text>
          <TouchableOpacity onPress={() => Linking.openURL(url)} style={{ marginTop: 14, backgroundColor: C.main, borderRadius: 14, paddingHorizontal: 20, paddingVertical: 12 }}>
            <Text style={{ color: '#fff', fontWeight: '800' }}>{t.openWeb}</Text>
          </TouchableOpacity>
        </View>
      ) : null}
      <RateModal b={book} visible={rate} onClose={() => setRate(false)} />
    </View>
  );
}

export default function Reader({ id }) {
  const { C, t, s, up, back, books, track, toast } = useApp();
  const book = books.find((b) => b.id === id) || { id, title: '' };
  const R = s.reader;
  const th = RT[R.theme] || RT.cream;
  const [chs, setChs] = useState(null);
  const [ci, setCi] = useState(0);
  const [body, setBody] = useState('');
  const [bl, setBl] = useState(false);
  const [panel, setPanel] = useState(null);
  const [tab, setTab] = useState('ch');
  const [bars, setBars] = useState(true);
  const [note, setNote] = useState('');
  const [rate, setRate] = useState(false);
  const sv = useRef(null);
  const y = useRef(0);
  const size = useRef({ c: 1, v: 1 });
  const restore = useRef(null);
  const cir = useRef(0);
  const chr = useRef(null);
  cir.current = ci;
  chr.current = chs;

  const setR = (p) => up((q) => ({ reader: { ...q.reader, ...p } }));
  const frac = () => {
    const l = chr.current ? chr.current.length : 1;
    const mx = Math.max(1, size.current.c - size.current.v);
    return Math.min(1, (cir.current + Math.min(1, y.current / mx)) / l);
  };
  const save = () => {
    if (!chr.current || !chr.current.length) return;
    up((q) => ({ pos: { ...q.pos, [id]: { ch: cir.current, y: Math.round(y.current) } }, prog: { ...q.prog, [id]: frac() }, last: id }));
  };

  useEffect(() => {
    getChapters(id).then((l) => {
      const p = s.pos[id];
      if (p && p.ch != null && l[p.ch]) { setCi(p.ch); restore.current = p.y || 0; }
      setChs(l);
    }).catch(() => setChs([]));
    const i = setInterval(() => track(15), 15000);
    return () => { clearInterval(i); save(); };
  }, []);

  useEffect(() => {
    if (!chs || !chs.length) return;
    let on = true;
    setBl(true);
    getChapter(chs[ci].id).then((b) => { if (on) { setBody(b); setBl(false); } }).catch(() => { if (on) { setBody(''); setBl(false); } });
    return () => { on = false; };
  }, [chs, ci]);

  if (chs && chs.length === 0) return <PdfView book={book} id={id} />;

  const onEnd = () => {
    save();
    const last = chr.current && cir.current === chr.current.length - 1;
    const mx = size.current.c - size.current.v;
    if (last && mx > 0 && y.current >= mx - 40 && !s.done.includes(id)) {
      up((q) => ({ done: [...q.done, id], prog: { ...q.prog, [id]: 1 } }));
      if (!s.rate[id]) setRate(true);
    }
  };

  const goCh = (n) => {
    if (!chs || n < 0 || n >= chs.length) return;
    y.current = 0; restore.current = null;
    setCi(n); setPanel(null);
    if (sv.current) sv.current.scrollTo({ y: 0, animated: false });
  };
  const mine = s.marks.filter((m) => m.b === id);
  const addMark = (n) => {
    if (!chs) return;
    const m = { i: String(Date.now()), b: id, ch: ci, y: Math.round(y.current), n: n || '', name: chs[ci].title };
    up((q) => ({ marks: [m, ...q.marks] }));
    toast(t.mark);
  };
  const delMark = (i) => up((q) => ({ marks: q.marks.filter((m) => m.i !== i) }));
  const openMark = (m) => {
    setPanel(null);
    if (m.ch === ci) { if (sv.current) sv.current.scrollTo({ y: m.y, animated: true }); }
    else { restore.current = m.y; setCi(m.ch); }
  };

  const total = chs ? chs.length : 1;
  const pc = Math.round(frac() * 100);
  const ic = th.text;
  const paras = body ? body.split(/\n+/).filter((x) => x.trim()) : [];
  const dkTheme = R.theme === 'night';
  const sheet = { backgroundColor: C.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, maxHeight: '78%' };

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <StatusBar style={dkTheme ? 'light' : 'dark'} />
      {bars ? (
        <View style={{ paddingTop: TOP, paddingBottom: 10, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => { save(); back(); }} style={{ padding: 8 }}><I name="chevron-back" size={24} color={ic} /></TouchableOpacity>
          <Text numberOfLines={1} style={{ flex: 1, color: ic, fontWeight: '700', fontSize: 14, opacity: 0.8, marginHorizontal: 6 }}>{chs && chs[ci] ? chs[ci].title : book.title}</Text>
          <TouchableOpacity onPress={() => addMark('')} style={{ padding: 8 }}><I name="bookmark-outline" size={22} color={ic} /></TouchableOpacity>
          <TouchableOpacity onPress={() => { setTab('ch'); setPanel('toc'); }} style={{ padding: 8 }}><I name="list" size={22} color={ic} /></TouchableOpacity>
          <TouchableOpacity onPress={() => setPanel('set')} style={{ padding: 8 }}><I name="text" size={22} color={ic} /></TouchableOpacity>
        </View>
      ) : <View style={{ height: TOP - 10 }} />}

      {chs === null || bl ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={C.main} size="large" /></View>
      ) : (
        <ScrollView
          ref={sv}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={64}
          onScroll={(e) => { y.current = e.nativeEvent.contentOffset.y; size.current = { c: e.nativeEvent.contentSize.height, v: e.nativeEvent.layoutMeasurement.height }; }}
          onMomentumScrollEnd={onEnd}
          onScrollEndDrag={onEnd}
          onContentSizeChange={(w, h) => {
            size.current.c = h;
            if (restore.current != null && h > 300) { if (sv.current) sv.current.scrollTo({ y: restore.current, animated: false }); restore.current = null; }
          }}
        >
          <TouchableWithoutFeedback onPress={() => setBars(!bars)}>
            <View style={{ paddingHorizontal: 24, paddingTop: 10, paddingBottom: 40 }}>
              <Text style={{ color: th.text, fontSize: R.size + 7, fontWeight: '800', marginBottom: 18, fontFamily: 'serif' }}>{chs && chs[ci] ? chs[ci].title : ''}</Text>
              {paras.map((p, i) => (
                <Text key={i} style={{ color: th.text, fontSize: R.size, lineHeight: R.size * 1.7, marginBottom: R.size * 0.7, fontFamily: 'serif' }}>{p}</Text>
              ))}
              {chs && ci < chs.length - 1 ? (
                <TouchableOpacity onPress={() => goCh(ci + 1)} style={{ marginTop: 20, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', backgroundColor: C.main, borderRadius: 18, paddingHorizontal: 24, paddingVertical: 14 }}>
                  <Text style={{ color: '#fff', fontWeight: '800', marginRight: 8 }}>{t.nextCh}</Text>
                  <I name="arrow-forward" size={18} color="#fff" />
                </TouchableOpacity>
              ) : null}
            </View>
          </TouchableWithoutFeedback>
        </ScrollView>
      )}

      {bars && chs && chs.length ? (
        <View style={{ paddingHorizontal: 18, paddingTop: 8, paddingBottom: 16 }}>
          <View style={{ height: 4, borderRadius: 2, backgroundColor: ic + '30', overflow: 'hidden' }}>
            <View style={{ width: pc + '%', height: 4, backgroundColor: C.gold }} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
            <TouchableOpacity onPress={() => goCh(ci - 1)} disabled={ci === 0} style={{ padding: 8, opacity: ci === 0 ? 0.3 : 1 }}><I name="play-skip-back" size={20} color={ic} /></TouchableOpacity>
            <Text style={{ color: ic, opacity: 0.7, fontWeight: '700', fontSize: 13 }}>{ci + 1}/{total} · {pc}%</Text>
            <TouchableOpacity onPress={() => goCh(ci + 1)} disabled={ci >= total - 1} style={{ padding: 8, opacity: ci >= total - 1 ? 0.3 : 1 }}><I name="play-skip-forward" size={20} color={ic} /></TouchableOpacity>
          </View>
        </View>
      ) : null}

      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#000', opacity: R.dim }} />

      <Modal visible={panel === 'toc'} transparent animationType="slide" onRequestClose={() => setPanel(null)}>
        <TouchableWithoutFeedback onPress={() => setPanel(null)}><View style={{ flex: 1, backgroundColor: '#0008' }} /></TouchableWithoutFeedback>
        <View style={sheet}>
          <View style={{ flexDirection: 'row', backgroundColor: C.bg, borderRadius: 16, padding: 4, marginBottom: 12 }}>
            {[['ch', t.toc], ['mk', t.marks]].map(([k, l]) => (
              <TouchableOpacity key={k} onPress={() => setTab(k)} style={{ flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', backgroundColor: tab === k ? C.main : 'transparent' }}>
                <Text style={{ fontWeight: '800', color: tab === k ? '#fff' : C.sub }}>{l}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <ScrollView keyboardShouldPersistTaps="handled">
            {tab === 'ch' ? (chs || []).map((c, i) => (
              <TouchableOpacity key={c.id} onPress={() => goCh(i)} style={{ paddingVertical: 14, borderBottomWidth: 1, borderColor: C.line, flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ flex: 1, color: i === ci ? C.main : C.text, fontWeight: i === ci ? '800' : '600', fontSize: 15 }}>{c.title}</Text>
                {i === ci ? <I name="bookmark" size={16} color={C.main} /> : null}
              </TouchableOpacity>
            )) : (
              <View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                  <TextInput value={note} onChangeText={setNote} placeholder={t.noteIn} placeholderTextColor={C.sub} style={{ flex: 1, backgroundColor: C.bg, color: C.text, borderRadius: 14, padding: 12 }} />
                  <TouchableOpacity onPress={() => { addMark(note.trim()); setNote(''); }} style={{ marginLeft: 8, backgroundColor: C.main, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 }}>
                    <Text style={{ color: '#fff', fontWeight: '800' }}>{t.addNote}</Text>
                  </TouchableOpacity>
                </View>
                {!mine.length ? <Text style={{ color: C.sub, textAlign: 'center', marginTop: 20 }}>{t.noMarks}</Text> : null}
                {mine.map((m) => (
                  <TouchableOpacity key={m.i} onPress={() => openMark(m)} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderColor: C.line }}>
                    <I name="bookmark" size={20} color={C.gold} />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text numberOfLines={1} style={{ color: C.text, fontWeight: '700' }}>{m.name}</Text>
                      {m.n ? <Text numberOfLines={2} style={{ color: C.sub, marginTop: 2 }}>{m.n}</Text> : null}
                    </View>
                    <TouchableOpacity onPress={() => delMark(m.i)} style={{ padding: 8 }}><I name="trash-outline" size={20} color={C.danger} /></TouchableOpacity>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>

      <Modal visible={panel === 'set'} transparent animationType="slide" onRequestClose={() => setPanel(null)}>
        <TouchableWithoutFeedback onPress={() => setPanel(null)}><View style={{ flex: 1, backgroundColor: '#0006' }} /></TouchableWithoutFeedback>
        <View style={sheet}>
          <Text style={{ fontSize: 20, fontWeight: '800', color: C.text, marginBottom: 16 }}>{t.settings}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <Text style={{ color: C.text, fontWeight: '700', fontSize: 15 }}>{t.fontSize}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.bg, borderRadius: 16 }}>
              <TouchableOpacity onPress={() => setR({ size: Math.max(14, R.size - 1) })} style={{ padding: 12 }}><I name="remove" size={22} color={C.text} /></TouchableOpacity>
              <Text style={{ color: C.text, fontWeight: '800', width: 34, textAlign: 'center' }}>{R.size}</Text>
              <TouchableOpacity onPress={() => setR({ size: Math.min(32, R.size + 1) })} style={{ padding: 12 }}><I name="add" size={22} color={C.text} /></TouchableOpacity>
            </View>
          </View>
          <Text style={{ color: C.text, fontWeight: '700', fontSize: 15, marginBottom: 10 }}>{t.readTheme}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
            {[['white', t.rw], ['cream', t.rc], ['gray', t.rg], ['night', t.rn]].map(([k, l]) => (
              <TouchableOpacity key={k} onPress={() => setR({ theme: k })} style={{ width: '23%', alignItems: 'center' }}>
                <View style={{ width: '100%', height: 56, borderRadius: 16, backgroundColor: RT[k].bg, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: R.theme === k ? C.gold : C.line }}>
                  <Text style={{ color: RT[k].text, fontWeight: '800', fontSize: 20, fontFamily: 'serif' }}>Aa</Text>
                </View>
                <Text style={{ color: C.sub, fontSize: 11, marginTop: 6 }}>{l}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={{ color: C.text, fontWeight: '700', fontSize: 15, marginBottom: 10 }}>{t.bright}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
            {[0, 0.2, 0.4, 0.6].map((d) => (
              <TouchableOpacity key={d} onPress={() => setR({ dim: d })} style={{ width: '23%', paddingVertical: 12, borderRadius: 14, alignItems: 'center', backgroundColor: R.dim === d ? C.main : C.bg }}>
                <I name={d === 0 ? 'sunny' : 'moon'} size={18} color={R.dim === d ? '#fff' : C.sub} />
              </TouchableOpacity>
            ))}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ color: C.text, fontWeight: '700', fontSize: 15 }}>{t.night}</Text>
            <Switch value={dkTheme} onValueChange={(v) => setR({ theme: v ? 'night' : 'cream' })} trackColor={{ true: C.main, false: C.line }} thumbColor="#fff" />
          </View>
        </View>
      </Modal>

      <RateModal b={book} visible={rate} onClose={() => setRate(false)} />
    </View>
  );
}
