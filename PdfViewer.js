import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, Modal, ActivityIndicator, Linking } from 'react-native';
import { WebView } from 'react-native-webview';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons as I } from '@expo/vector-icons';
import { useApp, TOP, useKeyboard } from './theme';
import { RateModal, Btn } from './components';

const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';

const html = (url, page) => `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=5,user-scalable=yes">
<style>
html,body{margin:0;background:#EDE6D8}body.n{background:#101413}
#w{padding:8px 0 40px}
.p{margin:0 auto 10px;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.25)}
canvas{display:block;width:100%;height:100%}
.n canvas{filter:invert(.92) hue-rotate(180deg)}
</style></head><body><div id="w"></div>
<script src="${PDFJS}pdf.min.js"></script>
<script>
var post=function(o){window.ReactNativeWebView.postMessage(JSON.stringify(o))};
var pdf,pages=[],cur=0,W=document.documentElement.clientWidth-16;
window.setNight=function(v){document.body.classList.toggle('n',v)};
window.goto=function(n){var x=pages[n-1];if(x)window.scrollTo(0,x.el.offsetTop-6)};
async function draw(i){
  var x=pages[i];if(!x||x.on)return;x.on=true;
  try{
    var pg=await pdf.getPage(i+1);var v=pg.getViewport({scale:1});
    var s=(W/v.width)*Math.min(window.devicePixelRatio||1,2);var vp=pg.getViewport({scale:s});
    var c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
    await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
    if(x.on){x.el.innerHTML='';x.el.appendChild(c);}
  }catch(e){x.on=false}
}
function free(i){var x=pages[i];if(!x||!x.on)return;x.on=false;x.el.innerHTML=''}
async function init(){
  try{
    var wt=await (await fetch('${PDFJS}pdf.worker.min.js')).text();
    pdfjsLib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([wt],{type:'text/javascript'}));
    pdf=await pdfjsLib.getDocument({url:${JSON.stringify(url)}}).promise;
    var p1=await pdf.getPage(1);var v1=p1.getViewport({scale:1});var ratio=v1.height/v1.width;
    var w=document.getElementById('w');
    for(var i=1;i<=pdf.numPages;i++){
      var d=document.createElement('div');d.className='p';d.style.width=W+'px';d.style.height=(W*ratio)+'px';
      w.appendChild(d);pages.push({el:d,on:false});
    }
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      var i=pages.findIndex(function(x){return x.el===e.target});
      if(e.isIntersecting)draw(i);else free(i);
    })},{rootMargin:'1800px 0px'});
    pages.forEach(function(x){io.observe(x.el)});
    post({t:'ready',total:pdf.numPages});
    setTimeout(function(){window.goto(${Math.max(1, page)})},200);
    window.addEventListener('scroll',function(){
      var y=window.scrollY+window.innerHeight*0.35,n=1;
      for(var i=0;i<pages.length;i++){if(pages[i].el.offsetTop<=y)n=i+1;else break}
      if(n!==cur){cur=n;post({t:'page',page:n,total:pdf.numPages})}
    },{passive:true});
  }catch(e){post({t:'error',m:String((e&&e.message)||e)})}
}
init();
</script></body></html>`;

export default function PdfViewer({ book, id }) {
  const { C, t, s, up, back, track } = useApp();
  const ref = useRef(null);
  const kb = useKeyboard();
  const url = (book.pdf_url || '').trim().replace(/ /g, '%20');
  const start = (s.pos[id] && s.pos[id].pg) || 1;
  const [info, setInfo] = useState({ page: start, total: 0 });
  const [ready, setReady] = useState(false);
  const [night, setNight] = useState(false);
  const [err, setErr] = useState('');
  const [jump, setJump] = useState(false);
  const [jv, setJv] = useState('');
  const [rate, setRate] = useState(false);
  const src = useMemo(() => ({ html: html(url, start), baseUrl: 'https://tinglacast.app' }), [url]);

  useEffect(() => {
    const i = setInterval(() => track(15), 15000);
    return () => clearInterval(i);
  }, []);

  const onMsg = (e) => {
    let m;
    try { m = JSON.parse(e.nativeEvent.data); } catch (x) { return; }
    if (m.t === 'ready') { setReady(true); setInfo((i) => ({ ...i, total: m.total })); }
    if (m.t === 'error') setErr(m.m);
    if (m.t === 'page') {
      setInfo({ page: m.page, total: m.total });
      up((q) => ({ pos: { ...q.pos, [id]: { pg: m.page } }, prog: { ...q.prog, [id]: m.page / m.total }, last: id }));
      if (m.total > 1 && m.page === m.total && !s.done.includes(id)) {
        up((q) => ({ done: [...q.done, id] }));
        if (!s.rate[id]) setRate(true);
      }
    }
  };
  const run = (js) => ref.current && ref.current.injectJavaScript(js + ';true;');
  const toggleNight = () => { const v = !night; setNight(v); run('window.setNight(' + v + ')'); };
  const doJump = () => {
    const n = parseInt(jv, 10);
    if (n >= 1 && n <= info.total) run('window.goto(' + n + ')');
    setJump(false); setJv('');
  };
  const pc = info.total ? info.page / info.total : 0;

  return (
    <View style={{ flex: 1, backgroundColor: night ? '#101413' : '#EDE6D8' }}>
      <LinearGradient colors={['#0F3D31', '#1F6F5C']} style={{ paddingTop: TOP, paddingBottom: 10, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center' }}>
        <TouchableOpacity onPress={back} style={{ padding: 8 }}><I name="chevron-back" size={24} color="#fff" /></TouchableOpacity>
        <Text numberOfLines={1} style={{ flex: 1, color: '#fff', fontWeight: '800', fontSize: 15, marginHorizontal: 6 }}>{book.title}</Text>
        <TouchableOpacity onPress={toggleNight} style={{ padding: 8 }}><I name={night ? 'sunny' : 'moon'} size={21} color="#fff" /></TouchableOpacity>
        <TouchableOpacity onPress={() => Linking.openURL(url)} style={{ padding: 8 }}><I name="open-outline" size={21} color="#fff" /></TouchableOpacity>
      </LinearGradient>
      <View style={{ height: 3, backgroundColor: '#ffffff22' }}><View style={{ width: pc * 100 + '%', height: 3, backgroundColor: '#E0B73A' }} /></View>

      {url && !err ? (
        <WebView ref={ref} source={src} originWhitelist={['*']} javaScriptEnabled domStorageEnabled mixedContentMode="always" onMessage={onMsg} onError={() => setErr('webview')} style={{ flex: 1, backgroundColor: 'transparent' }} />
      ) : null}
      {!ready && !err ? <View pointerEvents="none" style={{ position: 'absolute', top: 160, left: 0, right: 0, alignItems: 'center' }}><ActivityIndicator size="large" color="#1F6F5C" /><Text style={{ color: '#5a5a5a', marginTop: 12 }}>{t.load}</Text></View> : null}
      {err || !url ? (
        <View style={{ margin: 24, backgroundColor: C.card, borderRadius: 22, padding: 22, alignItems: 'center' }}>
          <Text style={{ color: C.text, textAlign: 'center' }}>{url ? t.pdfErr : t.noText}</Text>
          {url ? <Btn label={t.openWeb} onPress={() => Linking.openURL(url)} style={{ marginTop: 16, width: 220 }} /> : null}
        </View>
      ) : null}

      {ready ? (
        <TouchableOpacity onPress={() => setJump(true)} style={{ position: 'absolute', right: 16, bottom: 28, backgroundColor: '#0F3D31EE', borderRadius: 22, paddingHorizontal: 16, paddingVertical: 11, flexDirection: 'row', alignItems: 'center' }}>
          <I name="document-text-outline" size={16} color="#E0B73A" />
          <Text style={{ color: '#fff', fontWeight: '800', marginLeft: 8 }}>{info.page} / {info.total}</Text>
        </TouchableOpacity>
      ) : null}

      <Modal visible={jump} transparent animationType="fade" onRequestClose={() => setJump(false)}>
        <View style={{ flex: 1, backgroundColor: '#000A', alignItems: 'center', justifyContent: 'center', padding: 24, paddingBottom: 24 + kb }}>
          <View style={{ width: '100%', backgroundColor: C.card, borderRadius: 24, padding: 22 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: C.text, marginBottom: 12 }}>{t.jump} (1–{info.total})</Text>
            <TextInput value={jv} onChangeText={setJv} keyboardType="number-pad" autoFocus placeholder={String(info.page)} placeholderTextColor={C.sub} style={{ backgroundColor: C.bg, color: C.text, borderRadius: 14, padding: 14, fontSize: 18 }} />
            <Btn label="OK" onPress={doJump} style={{ marginTop: 14 }} />
            <TouchableOpacity onPress={() => setJump(false)} style={{ alignItems: 'center', padding: 14 }}><Text style={{ color: C.sub, fontWeight: '700' }}>{t.later}</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>
      <RateModal b={book} visible={rate} onClose={() => setRate(false)} />
    </View>
  );
}
