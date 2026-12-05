import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { Ionicons as I } from '@expo/vector-icons';
import { useApp, TOP } from './theme';
import { Cover, Bar } from './components';

export const BookRow = ({ b }) => {
  const { C, s, go } = useApp();
  const p = s.prog[b.id] || 0;
  return (
    <TouchableOpacity onPress={() => go({ k: 'book', id: b.id })} activeOpacity={0.85} style={{ flexDirection: 'row', backgroundColor: C.card, borderRadius: 20, padding: 12, marginBottom: 12, alignItems: 'center' }}>
      <Cover b={b} w={62} h={90} r={10} />
      <View style={{ flex: 1, marginLeft: 14 }}>
        <Text numberOfLines={2} style={{ color: C.text, fontWeight: '800', fontSize: 16 }}>{b.title}</Text>
        <Text numberOfLines={1} style={{ color: C.sub, marginTop: 2 }}>{b.author}</Text>
        {p > 0 ? (
          <View style={{ marginTop: 10, flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}><Bar p={p} h={6} /></View>
            <Text style={{ color: C.sub, fontSize: 12, marginLeft: 8, fontWeight: '700' }}>{Math.round(p * 100)}%</Text>
          </View>
        ) : null}
      </View>
      <I name="chevron-forward" size={20} color={C.sub} />
    </TouchableOpacity>
  );
};

export default function Library() {
  const { C, t, s, books } = useApp();
  const [seg, setSeg] = useState('r');
  const lists = {
    r: books.filter((b) => (s.prog[b.id] || 0) > 0 && !s.done.includes(b.id)),
    f: books.filter((b) => s.fav.includes(b.id)),
    d: books.filter((b) => s.done.includes(b.id)),
  };
  const empty = { r: t.emR, f: t.emF, d: t.emD };
  const icon = { r: 'book-outline', f: 'heart-outline', d: 'checkmark-done-outline' };
  const list = lists[seg];
  return (
    <View style={{ flex: 1 }}>
      <Text style={{ fontSize: 30, fontWeight: '800', color: C.text, paddingTop: TOP, paddingHorizontal: 20 }}>{t.tLib}</Text>
      <View style={{ flexDirection: 'row', backgroundColor: C.card, borderRadius: 18, padding: 4, marginHorizontal: 20, marginTop: 16, marginBottom: 16 }}>
        {[['r', t.reading], ['f', t.favs], ['d', t.doneL]].map(([k, l]) => (
          <TouchableOpacity key={k} onPress={() => setSeg(k)} style={{ flex: 1, paddingVertical: 11, borderRadius: 14, alignItems: 'center', backgroundColor: seg === k ? C.main : 'transparent' }}>
            <Text numberOfLines={1} style={{ fontWeight: '800', color: seg === k ? '#fff' : C.sub, fontSize: 13 }}>{l}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <FlatList
        data={list}
        keyExtractor={(b) => b.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
        renderItem={({ item }) => <BookRow b={item} />}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', marginTop: 60, paddingHorizontal: 30 }}>
            <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}>
              <I name={icon[seg]} size={38} color={C.main} />
            </View>
            <Text style={{ color: C.sub, textAlign: 'center', marginTop: 16, fontSize: 15, lineHeight: 22 }}>{empty[seg]}</Text>
          </View>
        }
      />
    </View>
  );
}
