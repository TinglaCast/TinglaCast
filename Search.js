import React, { useState } from 'react';
import { View, Text, FlatList, TextInput, ScrollView } from 'react-native';
import { Ionicons as I } from '@expo/vector-icons';
import { useApp, TOP } from './theme';
import { GEN } from './i18n';
import { Chip } from './components';
import { BookRow } from './Library';

export default function Search() {
  const { C, t, books } = useApp();
  const [q, setQ] = useState('');
  const [g, setG] = useState('');
  const list = books.filter((b) => (!g || b.category === g) && (b.title + ' ' + (b.author || '')).toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <View style={{ flex: 1 }}>
      <Text style={{ fontSize: 30, fontWeight: '800', color: C.text, paddingTop: TOP, paddingHorizontal: 20 }}>{t.tSearch}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 18, marginHorizontal: 20, marginTop: 16, paddingHorizontal: 14 }}>
        <I name="search" size={20} color={C.sub} />
        <TextInput value={q} onChangeText={setQ} placeholder={t.searchPh} placeholderTextColor={C.sub} style={{ flex: 1, padding: 14, color: C.text, fontSize: 15 }} />
        {q ? <I name="close-circle" size={20} color={C.sub} onPress={() => setQ('')} /> : null}
      </View>
      <View style={{ height: 52, marginTop: 14 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20 }}>
          <Chip label={t.allG} on={!g} onPress={() => setG('')} />
          {GEN.map((x, i) => <Chip key={x} label={t.gen[i]} on={g === x} onPress={() => setG(g === x ? '' : x)} />)}
        </ScrollView>
      </View>
      <FlatList
        data={list}
        keyExtractor={(b) => b.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
        renderItem={({ item }) => <BookRow b={item} />}
        ListEmptyComponent={<Text style={{ color: C.sub, textAlign: 'center', marginTop: 50 }}>{t.noRes}</Text>}
      />
    </View>
  );
}
