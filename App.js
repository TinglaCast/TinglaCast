import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, BackHandler, useColorScheme, ActivityIndicator, TouchableOpacity, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons as I } from '@expo/vector-icons';
import { Ctx, LIGHT, DARK, day, sh } from './theme';
import { text } from './i18n';
import * as api from './api';
import Onboarding from './Onboarding';
import Home from './Home';
import Library from './Library';
import Search from './Search';
import Stats from './Stats';
import Profile from './Profile';
import BookDetail from './BookDetail';
import Reader from './Reader';
import Auth from './Auth';
import Info from './Info';
import { Splash, FadeUp, Slide } from './anim';
import { About, Legal } from './About';

const DEF = { lang: 'uz', pref: 'auto', ob: false, interests: [], fav: [], pos: {}, prog: {}, done: [], rate: {}, marks: [], secs: {}, streak: { count: 0, last: '' }, goal: 15, reader: { size: 19, theme: 'cream', dim: 0 }, last: null, session: null, bookLang: 'all', pname: '' };
const TABS = [['home', 'home', 'home-outline', 'tHome'], ['lib', 'library', 'library-outline', 'tLib'], ['search', 'search', 'search-outline', 'tSearch'], ['stats', 'stats-chart', 'stats-chart-outline', 'tStats'], ['me', 'person', 'person-outline', 'tMe']];
const pack = (r) => ({ access_token: r.access_token, refresh_token: r.refresh_token, expires_at: r.expires_at || Math.floor(Date.now() / 1000) + (r.expires_in || 3600), user: r.user });

export default function App() {
  const scheme = useColorScheme();
  const [s, setS] = useState(DEF);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState('home');
  const [stack, setStack] = useState([]);
  const [books, setBooks] = useState([]);
  const [stats, setStats] = useState({});
  const [ld, setLd] = useState(true);
  const [err, setErr] = useState(false);
  const [msg, setMsg] = useState('');
  const [splash, setSplash] = useState(true);

  const up = useCallback((p) => setS((q) => ({ ...q, ...(typeof p === 'function' ? p(q) : p) })), []);
  const go = useCallback((e) => setStack((p) => [...p, e]), []);
  const back = useCallback(() => setStack((p) => p.slice(0, -1)), []);
  const toast = useCallback((m) => { setMsg(m); setTimeout(() => setMsg(''), 2200); }, []);
  const dark = s.pref === 'dark' || (s.pref === 'auto' && scheme === 'dark');
  const C = dark ? DARK : LIGHT;
  const t = text(s.lang);

  const track = useCallback((n) => setS((p) => {
    const d = day(), y = day(1);
    const secs = { ...p.secs, [d]: (p.secs[d] || 0) + n };
    const st = p.streak.last === d ? p.streak : { last: d, count: p.streak.last === y ? p.streak.count + 1 : 1 };
    return { ...p, secs, streak: st };
  }), []);

  const load = useCallback(async () => {
    setLd(true); setErr(false);
    try {
      const b = await api.getBooks();
      setBooks(b);
      AsyncStorage.setItem('tc2books', JSON.stringify(b)).catch(() => {});
    } catch (e) {
      try { const c = await AsyncStorage.getItem('tc2books'); if (c) setBooks(JSON.parse(c)); else setErr(true); } catch (x) { setErr(true); }
    }
    try {
      const r = await api.getStats(); const m = {};
      r.forEach((x) => { m[x.book_id] = { avg: Number(x.avg), cnt: Number(x.cnt) }; });
      setStats(m);
    } catch (e) {}
    setLd(false);
  }, []);

  useEffect(() => {
    AsyncStorage.getItem('tc2').then((v) => {
      if (v) { const j = JSON.parse(v); setS({ ...DEF, ...j, reader: { ...DEF.reader, ...(j.reader || {}) } }); }
      setReady(true);
    }).catch(() => setReady(true));
  }, []);
  useEffect(() => { if (ready) AsyncStorage.setItem('tc2', JSON.stringify(s)).catch(() => {}); }, [s, ready]);
  useEffect(() => { api.setSession(s.session); }, [s.session]);
  useEffect(() => {
    if (!ready) return;
    (async () => {
      const ss = s.session;
      if (ss && ss.expires_at * 1000 < Date.now() + 60000) {
        try { const ns = pack(await api.refresh(ss.refresh_token)); api.setSession(ns); up({ session: ns }); } catch (e) { api.setSession(null); up({ session: null }); }
      }
      load();
    })();
  }, [ready]);

  useEffect(() => {
    const h = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length) { back(); return true; }
      if (tab !== 'home') { setTab('home'); return true; }
      return false;
    });
    return () => h.remove();
  }, [stack, tab]);

  const submitReview = async (bid, rating, body) => {
    up((p) => ({ rate: { ...p.rate, [bid]: rating } }));
    let ss = s.session;
    if (!ss) return 'guest';
    try {
      if (ss.expires_at * 1000 < Date.now() + 60000) { ss = pack(await api.refresh(ss.refresh_token)); api.setSession(ss); up({ session: ss }); }
      const u = ss.user || {};
      await api.postReview({ book_id: bid, user_id: u.id, name: (u.user_metadata && u.user_metadata.name) || (u.email || '').split('@')[0], rating, body });
      load();
      return 'ok';
    } catch (e) { return 'err'; }
  };

  const vis = s.bookLang === 'all' ? books : books.filter((b) => !b.language || b.language === s.bookLang);
  const ctx = { C, dark, t, s, up, go, back, tab, setTab, books: vis, allBooks: books, stats, ld, err, load, track, submitReview, toast };
  const top = stack[stack.length - 1];
  const screens = { book: BookDetail, read: Reader, auth: Auth, about: About, legal: Legal, info: Info };
  const Top = top ? screens[top.k] : null;
  const Tab = { home: Home, lib: Library, search: Search, stats: Stats, me: Profile }[tab];

  if (!ready) return <View style={{ flex: 1, backgroundColor: LIGHT.bg, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={LIGHT.main} /></View>;

  return (
    <Ctx.Provider value={ctx}>
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        {splash ? <Splash tag={t.tag} onDone={() => setSplash(false)} /> : !s.ob ? <Onboarding /> : (
          <>
            <View style={{ flex: 1 }}><FadeUp key={tab} dy={14} dur={300} style={{ flex: 1 }}><Tab /></FadeUp></View>
            <View style={[{ flexDirection: 'row', backgroundColor: C.card, paddingTop: 8, paddingBottom: 12, paddingHorizontal: 6, borderTopLeftRadius: 24, borderTopRightRadius: 24 }, sh(14)]}>
              {TABS.map(([k, a, b, l]) => {
                const on = tab === k;
                return (
                  <TouchableOpacity key={k} onPress={() => setTab(k)} style={{ flex: 1, alignItems: 'center', paddingVertical: 4 }}>
                    <View style={{ paddingHorizontal: 16, paddingVertical: 5, borderRadius: 16, backgroundColor: on ? C.soft : 'transparent' }}>
                      <I name={on ? a : b} size={22} color={on ? C.main : C.sub} />
                    </View>
                    <Text style={{ fontSize: 11, fontWeight: on ? '800' : '600', color: on ? C.main : C.sub, marginTop: 2 }} numberOfLines={1}>{t[l]}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {Top ? <View style={[StyleSheet.absoluteFill, { backgroundColor: C.bg }]}><Slide key={stack.length + top.k}><Top {...top} /></Slide></View> : null}
            {msg ? <View pointerEvents="none" style={{ position: 'absolute', bottom: 110, left: 24, right: 24, alignItems: 'center' }}><View style={{ backgroundColor: '#1E2A27F2', paddingHorizontal: 18, paddingVertical: 12, borderRadius: 16 }}><Text style={{ color: '#fff', fontWeight: '700' }}>{msg}</Text></View></View> : null}
          </>
        )}
      </View>
    </Ctx.Provider>
  );
}
