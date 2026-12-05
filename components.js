import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, TextInput, Modal, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons as I } from '@expo/vector-icons';
import { useApp, G, gi, sh, TOP, useKeyboard } from './theme';
import { Press } from './anim';

export const Cover = ({ b, w, h, r = 14 }) =>
  b.cover_url ? (
    <Image source={{ uri: b.cover_url }} style={[{ width: w, height: h, borderRadius: r, backgroundColor: '#D9D2C3' }, sh(6)]} />
  ) : (
    <LinearGradient colors={G[gi(b.title)]} style={[{ width: w, height: h, borderRadius: r, padding: Math.max(8, w / 12), justifyContent: 'space-between' }, sh(6)]}>
      <I name="book" size={Math.max(16, h / 6)} color="#ffffff88" />
      <Text numberOfLines={4} style={{ color: '#fff', fontWeight: '800', fontSize: Math.max(10, h / 14) }}>{b.title}</Text>
    </LinearGradient>
  );

export const Stars = ({ v = 0, size = 18, onPress }) => {
  const { C } = useApp();
  return (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const on = n <= Math.round(v);
        const ic = <I name={on ? 'star' : 'star-outline'} size={size} color={on ? C.gold : C.sub} />;
        return onPress ? (
          <TouchableOpacity key={n} onPress={() => onPress(n)} hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }} style={{ marginRight: 4 }}>{ic}</TouchableOpacity>
        ) : (
          <View key={n} style={{ marginRight: 2 }}>{ic}</View>
        );
      })}
    </View>
  );
};

export const Bar = ({ p, h = 8, fg }) => {
  const { C } = useApp();
  return (
    <View style={{ height: h, borderRadius: h, backgroundColor: C.line, overflow: 'hidden' }}>
      <View style={{ width: Math.max(0, Math.min(1, p || 0)) * 100 + '%', height: h, borderRadius: h, backgroundColor: fg || C.gold }} />
    </View>
  );
};

export const Btn = ({ label, onPress, icon, kind = 'main', style, disabled, busy }) => {
  const { C } = useApp();
  const solid = kind === 'main';
  const inner = (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, paddingHorizontal: 18 }}>
      {busy ? <ActivityIndicator color={solid ? '#fff' : C.main} /> : (
        <>
          {icon ? <I name={icon} size={20} color={solid ? '#fff' : C.main} style={{ marginRight: 8 }} /> : null}
          <Text style={{ color: solid ? '#fff' : C.main, fontWeight: '800', fontSize: 16 }}>{label}</Text>
        </>
      )}
    </View>
  );
  return (
    <Press onPress={onPress} disabled={disabled || busy} style={[{ borderRadius: 18, overflow: 'hidden', opacity: disabled ? 0.5 : 1 }, !solid && { borderWidth: 1.5, borderColor: C.main }, style]}>
      {solid ? <LinearGradient colors={['#2A8A70', '#1F6F5C']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>{inner}</LinearGradient> : inner}
    </Press>
  );
};

export const Chip = ({ label, on, onPress }) => {
  const { C } = useApp();
  return (
    <TouchableOpacity onPress={onPress} style={{ paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20, marginRight: 8, marginBottom: 8, backgroundColor: on ? C.main : C.card, borderWidth: 1, borderColor: on ? C.main : C.line }}>
      <Text style={{ color: on ? '#fff' : C.text, fontWeight: '700' }}>{label}</Text>
    </TouchableOpacity>
  );
};

export const Head = ({ title, right }) => {
  const { C } = useApp();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginTop: 26, marginBottom: 12 }}>
      <Text style={{ fontSize: 20, fontWeight: '800', color: C.text }}>{title}</Text>
      {right}
    </View>
  );
};

export const Top = ({ title, onBack, right }) => {
  const { C, back } = useApp();
  return (
    <View style={{ paddingTop: TOP, paddingHorizontal: 12, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', backgroundColor: C.bg }}>
      <TouchableOpacity onPress={onBack || back} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' }}>
        <I name="chevron-back" size={22} color={C.text} />
      </TouchableOpacity>
      <Text numberOfLines={1} style={{ flex: 1, marginHorizontal: 12, fontSize: 18, fontWeight: '800', color: C.text }}>{title}</Text>
      {right}
    </View>
  );
};

export const BookCard = ({ b, w = 122 }) => {
  const { C, stats, go } = useApp();
  const st = stats[b.id];
  return (
    <Press onPress={() => go({ k: 'book', id: b.id })} scale={0.95} style={{ width: w, marginRight: 14 }}>
      <View>
        <Cover b={b} w={w} h={Math.round(w * 1.45)} />
        {st ? (
          <View style={{ position: 'absolute', top: 8, right: 8, flexDirection: 'row', alignItems: 'center', backgroundColor: '#000000AA', borderRadius: 10, paddingHorizontal: 7, paddingVertical: 3 }}>
            <I name="star" size={11} color="#F3D25A" />
            <Text style={{ color: '#fff', fontSize: 11, fontWeight: '800', marginLeft: 3 }}>{st.avg}</Text>
          </View>
        ) : null}
      </View>
      <Text numberOfLines={2} style={{ color: C.text, fontWeight: '800', marginTop: 10, fontSize: 14 }}>{b.title}</Text>
      <Text numberOfLines={1} style={{ color: C.sub, fontSize: 12, marginTop: 2 }}>{b.author}</Text>
    </Press>
  );
};

export const RateModal = ({ b, visible, onClose }) => {
  const { C, t, s, submitReview, toast, go } = useApp();
  const [r, setR] = useState(s.rate[b.id] || 5);
  const [tx, setTx] = useState('');
  const [busy, setBusy] = useState(false);
  const kb = useKeyboard();
  const send = async () => {
    setBusy(true);
    const res = await submitReview(b.id, r, tx.trim());
    setBusy(false);
    if (res === 'ok') toast(t.sent);
    else if (res === 'guest') toast(t.loginToRev);
    onClose();
  };
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: '#000A', alignItems: 'center', justifyContent: 'center', padding: 24, paddingBottom: 24 + kb }}>
        <View style={[{ width: '100%', backgroundColor: C.card, borderRadius: 26, padding: 24, alignItems: 'center' }, sh(10)]}>
          <Text style={{ fontSize: 22, fontWeight: '800', color: C.text, textAlign: 'center' }}>{t.done} 🎉</Text>
          <Text style={{ color: C.sub, marginTop: 6, marginBottom: 14 }}>{t.rateQ}</Text>
          <Stars v={r} size={38} onPress={setR} />
          <TextInput value={tx} onChangeText={setTx} placeholder={t.revPh} placeholderTextColor={C.sub} multiline style={{ width: '100%', minHeight: 80, marginTop: 16, padding: 14, borderRadius: 16, backgroundColor: C.bg, color: C.text, textAlignVertical: 'top' }} />
          <Btn label={t.send} onPress={send} busy={busy} style={{ width: '100%', marginTop: 16 }} />
          <TouchableOpacity onPress={onClose} style={{ marginTop: 14 }}><Text style={{ color: C.sub, fontWeight: '700' }}>{t.later}</Text></TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};
