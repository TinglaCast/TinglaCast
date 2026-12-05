import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons as I } from '@expo/vector-icons';
import { useApp, TOP, G } from './theme';
import { GEN, LANGS } from './i18n';
import { Btn } from './components';

export default function Onboarding() {
  const { C, t, s, up } = useApp();
  const [step, setStep] = useState(0);
  const [sel, setSel] = useState([]);
  const tog = (g) => setSel((p) => (p.includes(g) ? p.filter((x) => x !== g) : [...p, g]));
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: TOP, paddingHorizontal: 22 }}>
      <View style={{ flexDirection: 'row', marginTop: 14 }}>
        {[0, 1].map((i) => (
          <View key={i} style={{ flex: 1, height: 5, borderRadius: 3, marginRight: i === 0 ? 8 : 0, backgroundColor: i <= step ? C.main : C.line }} />
        ))}
      </View>
      <Text style={{ fontSize: 32, fontWeight: '800', color: C.text, marginTop: 28 }}>{step === 0 ? t.obT1 : t.obT2}</Text>
      <Text style={{ color: C.sub, marginTop: 8, fontSize: 15, lineHeight: 22 }}>{step === 0 ? t.obS1 : t.obS2}</Text>
      {step === 0 ? (
        <View style={{ marginTop: 28 }}>
          {LANGS.map(([k, n]) => (
            <TouchableOpacity key={k} onPress={() => up({ lang: k })} activeOpacity={0.8} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.card, borderRadius: 20, padding: 20, marginBottom: 12, borderWidth: 2, borderColor: s.lang === k ? C.main : 'transparent' }}>
              <Text style={{ fontSize: 19, fontWeight: '700', color: C.text }}>{n}</Text>
              {s.lang === k ? <I name="checkmark-circle" size={28} color={C.main} /> : <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: C.line }} />}
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <ScrollView style={{ marginTop: 20 }} showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {GEN.map((g, i) => {
              const on = sel.includes(g);
              return (
                <TouchableOpacity key={g} onPress={() => tog(g)} activeOpacity={0.85} style={{ width: '48%', marginBottom: 12 }}>
                  <LinearGradient colors={G[i % G.length]} style={{ height: 96, borderRadius: 20, padding: 14, justifyContent: 'flex-end', borderWidth: 3, borderColor: on ? C.gold : 'transparent' }}>
                    {on ? <I name="checkmark-circle" size={24} color="#fff" style={{ position: 'absolute', top: 10, right: 10 }} /> : null}
                    <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>{t.gen[i]}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={{ height: 20 }} />
        </ScrollView>
      )}
      <View style={{ flex: step === 0 ? 1 : 0 }} />
      <View style={{ paddingBottom: 26, paddingTop: 10 }}>
        {step === 0 ? (
          <Btn label={t.next} onPress={() => setStep(1)} />
        ) : (
          <>
            <Btn label={t.go} onPress={() => up({ ob: true, interests: sel })} disabled={!sel.length} />
            <TouchableOpacity onPress={() => up({ ob: true, interests: [] })} style={{ alignItems: 'center', padding: 16 }}>
              <Text style={{ color: C.sub, fontWeight: '700', fontSize: 15 }}>{t.skip}</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}
