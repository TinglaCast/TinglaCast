import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, Linking } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons as I } from '@expo/vector-icons';
import { useApp, TOP } from './theme';
import { Top } from './components';
import { LINKS, VERSION } from './config';

const Link = ({ icon, color, label, url }) => {
  const { C } = useApp();
  if (!url) return null;
  return (
    <TouchableOpacity onPress={() => Linking.openURL(url)} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 20, padding: 16, marginBottom: 10 }}>
      <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: color + '22', alignItems: 'center', justifyContent: 'center' }}>
        <I name={icon} size={22} color={color} />
      </View>
      <Text style={{ flex: 1, marginLeft: 14, fontWeight: '800', color: C.text }}>{label}</Text>
      <I name="open-outline" size={18} color={C.sub} />
    </TouchableOpacity>
  );
};

export function About() {
  const { C, t, go } = useApp();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Top title={t.about} />
      <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={['#0F3D31', '#1F6F5C']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 30, padding: 26, alignItems: 'center' }}>
          <Image source={require('./icon.png')} style={{ width: 96, height: 96, borderRadius: 26 }} />
          <Text style={{ color: '#fff', fontSize: 28, fontWeight: '800', marginTop: 16 }}>TinglaCast</Text>
          <Text style={{ color: '#F3D25A', fontWeight: '700', marginTop: 4 }}>{t.tag}</Text>
          <Text style={{ color: '#CFE5DE', textAlign: 'center', lineHeight: 22, marginTop: 14 }}>{t.aboutBody}</Text>
        </LinearGradient>
        <View style={{ marginTop: 20 }}>
          <Link icon="logo-youtube" color="#E0352B" label={t.yt} url={LINKS.youtube} />
          <Link icon="paper-plane" color="#2A9AD6" label={t.tg} url={LINKS.telegram} />
          <Link icon="mail" color="#C9A227" label={t.mail + ' · ' + LINKS.email} url={'mailto:' + LINKS.email} />
        </View>
        {[['terms', 'document-text', t.terms], ['priv', 'shield-checkmark', t.privacy], ['copy', 'ribbon', t.copyright]].map(([w, ic, l]) => (
          <TouchableOpacity key={w} onPress={() => go({ k: 'legal', w })} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 20, padding: 16, marginBottom: 10 }}>
            <I name={ic} size={22} color={C.main} />
            <Text style={{ flex: 1, marginLeft: 14, fontWeight: '700', color: C.text }}>{l}</Text>
            <I name="chevron-forward" size={18} color={C.sub} />
          </TouchableOpacity>
        ))}
        <Text style={{ textAlign: 'center', color: C.sub, marginTop: 14, fontSize: 12 }}>{t.version} {VERSION} · {t.free}</Text>
      </ScrollView>
    </View>
  );
}

export function Legal({ w }) {
  const { C, t } = useApp();
  const m = { terms: [t.terms, t.termsBody], priv: [t.privacy, t.privBody], copy: [t.copyright, t.copyBody] }[w] || ['', ''];
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Top title={m[0]} />
      <ScrollView contentContainerStyle={{ padding: 22 }}>
        <Text style={{ color: C.text, fontSize: 16, lineHeight: 26 }}>{m[1]}</Text>
      </ScrollView>
    </View>
  );
}
