import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useApp, useKeyboard } from './theme';
import { Btn, Top } from './components';
import * as api from './api';

export default function Auth() {
  const { C, t, up, back } = useApp();
  const kb = useKeyboard();
  const [mode, setMode] = useState('in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const inp = { backgroundColor: C.card, color: C.text, borderRadius: 16, padding: 16, marginBottom: 12, fontSize: 15 };

  const submit = async () => {
    setBusy(true); setErr(''); setInfo('');
    try {
      api.setSession(null);
      let r;
      if (mode === 'up') {
        r = await api.signUp(email.trim(), pass, name.trim());
        if (!r.access_token) { setInfo(t.confirmMsg); setBusy(false); return; }
      } else {
        r = await api.signIn(email.trim(), pass);
      }
      up({ session: { access_token: r.access_token, refresh_token: r.refresh_token, expires_at: r.expires_at || Math.floor(Date.now() / 1000) + (r.expires_in || 3600), user: r.user } });
      back();
    } catch (e) {
      setErr(t.authErr + (e.message ? '\n' + e.message : ''));
    }
    setBusy(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Top title="" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 24, paddingBottom: 24 + kb }}>
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <Image source={require('./icon.png')} style={{ width: 84, height: 84, borderRadius: 22 }} />
          <Text style={{ fontSize: 28, fontWeight: '800', color: C.text, marginTop: 16 }}>{mode === 'in' ? t.login : t.signup}</Text>
          <Text style={{ color: C.sub, marginTop: 6, textAlign: 'center' }}>{t.loginHint}</Text>
        </View>
        {mode === 'up' ? <TextInput value={name} onChangeText={setName} placeholder={t.name} placeholderTextColor={C.sub} style={inp} /> : null}
        <TextInput value={email} onChangeText={setEmail} placeholder={t.email} placeholderTextColor={C.sub} autoCapitalize="none" keyboardType="email-address" style={inp} />
        <TextInput value={pass} onChangeText={setPass} placeholder={t.pass} placeholderTextColor={C.sub} secureTextEntry autoCapitalize="none" style={inp} />
        {err ? <Text style={{ color: C.danger, marginBottom: 12 }}>{err}</Text> : null}
        {info ? <Text style={{ color: C.main, marginBottom: 12, fontWeight: '700' }}>{info}</Text> : null}
        <Btn label={mode === 'in' ? t.login : t.signup} onPress={submit} busy={busy} disabled={!email || pass.length < 6} />
        <TouchableOpacity onPress={() => { setMode(mode === 'in' ? 'up' : 'in'); setErr(''); setInfo(''); }} style={{ alignItems: 'center', padding: 18 }}>
          <Text style={{ color: C.main, fontWeight: '800' }}>{mode === 'in' ? t.noAcc : t.haveAcc}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
