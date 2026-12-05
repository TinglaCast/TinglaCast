import React from 'react';
import { Platform, StatusBar as SB, Keyboard } from 'react-native';

export const Ctx = React.createContext(null);
export const useApp = () => React.useContext(Ctx);
export const TOP = Platform.OS === 'android' ? (SB.currentHeight || 30) + 8 : 54;

export const LIGHT = { bg: '#F6F1E7', card: '#FFFFFF', text: '#1E2A27', sub: '#6F7A75', line: '#E4DDCE', main: '#1F6F5C', dark: '#0F3D31', gold: '#C9A227', soft: '#E3F0EC', danger: '#C0392B' };
export const DARK = { bg: '#0E1513', card: '#17211E', text: '#EEF3F0', sub: '#93A19B', line: '#25332E', main: '#34B58F', dark: '#0A2A22', gold: '#E0B73A', soft: '#1B2D27', danger: '#E5604F' };
export const RT = {
  white: { bg: '#FFFFFF', text: '#1B1B1B' },
  cream: { bg: '#F4EAD5', text: '#3A2E1F' },
  gray: { bg: '#DADDDC', text: '#1F2423' },
  night: { bg: '#101413', text: '#C8CFCB' },
};
export const G = [['#0F3D31', '#1F6F5C'], ['#6B4423', '#B07A3F'], ['#1F3A63', '#3E6FB5'], ['#5B2340', '#B04578'], ['#352B63', '#6D5CC0'], ['#5A4A12', '#C9A227']];
export const gi = (s) => [...(s || '')].reduce((a, c) => a + c.charCodeAt(0), 0) % G.length;
export const sh = (e = 6) => ({ shadowColor: '#000', shadowOpacity: 0.16, shadowRadius: e + 2, shadowOffset: { width: 0, height: e / 2 }, elevation: e });
export const day = (off = 0) => {
  const d = new Date(Date.now() - off * 864e5);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};

export const useKeyboard = () => {
  const [h, setH] = React.useState(0);
  React.useEffect(() => {
    const a = Keyboard.addListener('keyboardDidShow', (e) => setH(e.endCoordinates.height));
    const b = Keyboard.addListener('keyboardDidHide', () => setH(0));
    return () => { a.remove(); b.remove(); };
  }, []);
  return h;
};
