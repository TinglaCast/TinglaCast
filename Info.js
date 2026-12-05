import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { useApp, useKeyboard } from './theme';
import { GEN } from './i18n';
import { Top, Btn, Chip } from './components';
import * as api from './api';

export default function Info() {
  const { C, t, s, up, back, toast } = useApp();
  const u = s.session && s.session.user;
  const cur = (u && u.user_metadata && u.user_metadata.name) || s.pname || '';
  const [name, setName] = useState(cur);
  const [sel, setSel] = useState(s.interests);
  const [busy, setBusy] = useState(false);
  const kb = useKeyboard();
  const tog = (g) => setSel((p) => (p.includes(g) ? p.filter((x) => x !== g) : [...p, g]));
  const inp = { backgroundColor: C.card, color: C.text, borderRadius: 16, padding: 16, marginBottom: 12, fontSize: 15 };
  const lbl = { color: C.sub, fontWeight: '700', marginBottom: 8, marginTop: 8 };

  const save = async () => {
    setBusy(true);
    const nm = name.trim();
    try { if (u && nm) await api.updateUser({ name: nm }); } catch (e) {}
    up((q) => ({
      pname: nm,
      interests: sel,
      session: q.session ? { ...q.session, user: { ...q.session.user, user_metadata: { ...(q.session.user.user_metadata || {}), name: nm } } } : null,
    }));
    setBusy(false);
    toast(t.saved);
    back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Top title={t.pInfo} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: 30 + kb }}>
        <Text style={lbl}>{t.name}</Text>
        <TextInput value={name} onChangeText={setName} placeholder={t.name} placeholderTextColor={C.sub} style={inp} />
        {u ? (<><Text style={lbl}>{t.email}</Text><TextInput value={u.email} editable={false} style={[inp, { opacity: 0.6 }]} /></>) : null}
        <Text style={lbl}>{t.interests}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {GEN.map((g, i) => <Chip key={g} label={t.gen[i]} on={sel.includes(g)} onPress={() => tog(g)} />)}
        </View>
        <Btn label={t.save} onPress={save} busy={busy} style={{ marginTop: 20 }} />
      </ScrollView>
    </View>
  );
}
