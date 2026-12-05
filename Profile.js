import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons as I } from '@expo/vector-icons';
import { useApp, TOP } from './theme';
import { LANGS } from './i18n';
import { Chip, Btn } from './components';
import { VERSION } from './config';

const Item = ({ icon, label, onPress, color }) => {
  const { C } = useApp();
  return (
    <TouchableOpacity onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 15 }}>
      <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: (color || C.main) + '22', alignItems: 'center', justifyContent: 'center' }}>
        <I name={icon} size={20} color={color || C.main} />
      </View>
      <Text style={{ flex: 1, marginLeft: 14, color: C.text, fontWeight: '700', fontSize: 15 }}>{label}</Text>
      <I name="chevron-forward" size={18} color={C.sub} />
    </TouchableOpacity>
  );
};

export default function Profile() {
  const { C, t, s, up, go } = useApp();
  const u = s.session && s.session.user;
  const name = u ? (u.user_metadata && u.user_metadata.name) || (u.email || '').split('@')[0] : t.guest;
  const card = { backgroundColor: C.card, borderRadius: 24, padding: 18, marginHorizontal: 20, marginTop: 14 };
  const lbl = { fontWeight: '800', color: C.text, fontSize: 15, marginBottom: 12 };
  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={['#0F3D31', '#1F6F5C']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingTop: TOP + 8, paddingBottom: 28, paddingHorizontal: 22, borderBottomLeftRadius: 32, borderBottomRightRadius: 32, flexDirection: 'row', alignItems: 'center' }}>
        <LinearGradient colors={['#E0B73A', '#C9A227']} style={{ width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontSize: 30, fontWeight: '800' }}>{(name || '?').charAt(0).toUpperCase()}</Text>
        </LinearGradient>
        <View style={{ flex: 1, marginLeft: 16 }}>
          <Text numberOfLines={1} style={{ color: '#fff', fontSize: 22, fontWeight: '800' }}>{name}</Text>
          {u ? <Text numberOfLines={1} style={{ color: '#CFE5DE', marginTop: 2 }}>{u.email}</Text> : <Text style={{ color: '#CFE5DE', marginTop: 2, fontSize: 13 }}>{t.loginHint}</Text>}
        </View>
      </LinearGradient>

      {!u ? <Btn label={t.login} icon="log-in-outline" onPress={() => go({ k: 'auth' })} style={{ marginHorizontal: 20, marginTop: 18 }} /> : null}

      <View style={card}>
        <Text style={lbl}>{t.lang}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{LANGS.map(([k, n]) => <Chip key={k} label={n} on={s.lang === k} onPress={() => up({ lang: k })} />)}</View>
        <Text style={[lbl, { marginTop: 8 }]}>{t.theme}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {[['auto', t.tAuto], ['light', t.tLight], ['dark', t.tDark]].map(([k, n]) => <Chip key={k} label={n} on={s.pref === k} onPress={() => up({ pref: k })} />)}
        </View>
      </View>

      <View style={[card, { paddingVertical: 4 }]}>
        <Item icon="information-circle" label={t.about} onPress={() => go({ k: 'about' })} />
        <Item icon="document-text" label={t.terms} color="#3E6FB5" onPress={() => go({ k: 'legal', w: 'terms' })} />
        <Item icon="shield-checkmark" label={t.privacy} color="#6D5CC0" onPress={() => go({ k: 'legal', w: 'priv' })} />
        {u ? <Item icon="log-out-outline" label={t.logout} color={C.danger} onPress={() => up({ session: null })} /> : null}
      </View>
      <Text style={{ textAlign: 'center', color: C.sub, marginTop: 18, fontSize: 12 }}>TinglaCast · {t.version} {VERSION}</Text>
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}
