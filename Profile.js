import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons as I } from '@expo/vector-icons';
import { useApp, TOP } from './theme';
import { LANGS } from './i18n';
import { Chip, Btn, Bar } from './components';
import { FadeUp, Press } from './anim';
import { VERSION, LINKS } from './config';

const Item = ({ icon, label, onPress, color, last }) => {
  const { C } = useApp();
  return (
    <TouchableOpacity onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: last ? 0 : 1, borderColor: C.line }}>
      <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: (color || C.main) + '22', alignItems: 'center', justifyContent: 'center' }}>
        <I name={icon} size={20} color={color || C.main} />
      </View>
      <Text style={{ flex: 1, marginLeft: 14, color: color && color === C.danger ? color : C.text, fontWeight: '700', fontSize: 15 }}>{label}</Text>
      <I name="chevron-forward" size={18} color={C.sub} />
    </TouchableOpacity>
  );
};

const Section = ({ title, children }) => {
  const { C } = useApp();
  return (
    <View style={{ marginHorizontal: 20, marginTop: 16 }}>
      <Text style={{ color: C.sub, fontWeight: '800', fontSize: 13, marginLeft: 6, marginBottom: 8, letterSpacing: 0.5 }}>{title.toUpperCase()}</Text>
      <View style={{ backgroundColor: C.card, borderRadius: 24, paddingHorizontal: 16, paddingVertical: 4 }}>{children}</View>
    </View>
  );
};

export default function Profile() {
  const { C, t, s, up, go, setTab } = useApp();
  const u = s.session && s.session.user;
  const uname = (u && u.user_metadata && u.user_metadata.name) || s.pname || '';
  const name = uname || (u ? (u.email || '').split('@')[0] : t.guest);
  const steps = [!!uname, !!u, s.interests.length > 0, s.done.length > 0 || Object.keys(s.rate).length > 0];
  const pct = Math.round((steps.filter(Boolean).length / steps.length) * 100);
  const chat = LINKS.telegram || 'mailto:' + LINKS.email;
  const BL = [['all', t.allL], ['uz', 'UZ'], ['ru', 'RU'], ['en', 'EN'], ['ar', 'AR']];
  const lbl = { fontWeight: '800', color: C.text, fontSize: 14, marginTop: 12, marginBottom: 10 };

  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
      <FadeUp dy={16}>
        <LinearGradient colors={['#0F3D31', '#1F6F5C']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingTop: TOP + 8, paddingBottom: 28, paddingHorizontal: 22, borderBottomLeftRadius: 32, borderBottomRightRadius: 32, flexDirection: 'row', alignItems: 'center' }}>
          <LinearGradient colors={['#E0B73A', '#C9A227']} style={{ width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontSize: 30, fontWeight: '800' }}>{(name || '?').charAt(0).toUpperCase()}</Text>
          </LinearGradient>
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text numberOfLines={1} style={{ color: '#fff', fontSize: 22, fontWeight: '800' }}>{name}</Text>
            {u ? <Text numberOfLines={1} style={{ color: '#CFE5DE', marginTop: 2 }}>{u.email}</Text> : <Text style={{ color: '#CFE5DE', marginTop: 2, fontSize: 13 }}>{t.loginHint}</Text>}
          </View>
        </LinearGradient>
      </FadeUp>

      {!u ? <FadeUp delay={80}><Btn label={t.login} icon="log-in-outline" onPress={() => go({ k: 'auth' })} style={{ marginHorizontal: 20, marginTop: 18 }} /></FadeUp> : null}

      {pct < 100 ? (
        <FadeUp delay={140}>
          <Press onPress={() => go({ k: 'info' })} scale={0.98} style={{ marginHorizontal: 20, marginTop: 16 }}>
            <LinearGradient colors={['#C9A227', '#E8C24A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 24, padding: 18 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <I name="sparkles" size={26} color="#fff" />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>{t.compT}</Text>
                  <Text style={{ color: '#FFF6D6', fontSize: 13, marginTop: 2 }}>{t.compS}</Text>
                </View>
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 20 }}>{pct}%</Text>
              </View>
              <View style={{ height: 8, borderRadius: 4, backgroundColor: '#ffffff55', marginTop: 14, overflow: 'hidden' }}>
                <View style={{ width: pct + '%', height: 8, backgroundColor: '#fff' }} />
              </View>
            </LinearGradient>
          </Press>
        </FadeUp>
      ) : null}

      <FadeUp delay={200}>
        <Section title={t.acc}>
          <Item icon="person-circle" label={t.pInfo} onPress={() => go({ k: 'info' })} />
          <Item icon="library" label={t.myB} color="#3E6FB5" onPress={() => setTab('lib')} />
          <Item icon="trophy" label={t.ach} color="#C9A227" onPress={() => setTab('stats')} last />
        </Section>

        <Section title={t.sett}>
          <Text style={lbl}>{t.lang}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{LANGS.map(([k, n]) => <Chip key={k} label={n} on={s.lang === k} onPress={() => up({ lang: k })} />)}</View>
          <Text style={lbl}>{t.bLang}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{BL.map(([k, n]) => <Chip key={k} label={n} on={s.bookLang === k} onPress={() => up({ bookLang: k })} />)}</View>
          <Text style={lbl}>{t.disp}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 4 }}>
            {[['auto', t.tAuto], ['light', t.tLight], ['dark', t.tDark]].map(([k, n]) => <Chip key={k} label={n} on={s.pref === k} onPress={() => up({ pref: k })} />)}
          </View>
        </Section>

        <Section title={t.help}>
          <Item icon="information-circle" label={t.about} color="#D6528B" onPress={() => go({ k: 'about' })} />
          <Item icon="document-text" label={t.terms} color="#3E8FD6" onPress={() => go({ k: 'legal', w: 'terms' })} />
          <Item icon="shield-checkmark" label={t.privacy} color="#6D5CC0" onPress={() => go({ k: 'legal', w: 'priv' })} />
          <Item icon="chatbubble-ellipses" label={t.chat} color="#2EB872" onPress={() => Linking.openURL(chat)} last />
        </Section>

        {u ? (
          <Section title={t.logout}>
            <Item icon="log-out-outline" label={t.logout} color={C.danger} onPress={() => up({ session: null })} last />
          </Section>
        ) : null}
      </FadeUp>
      <Text style={{ textAlign: 'center', color: C.sub, marginTop: 20, fontSize: 12 }}>TinglaCast · {t.version} {VERSION}</Text>
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}
