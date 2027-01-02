// 저장소: 브라우저 저장(localStorage)이 기본이고, claude.ai에 로그인한 사람은 클라우드(아티팩트 db)에도 함께 저장한다.
// 공개 게임은 claude.ai 안의 칸에서 돌아서 브라우저 저장이 막히거나 업데이트 때 사라질 수 있다 → 클라우드에서 되살린다.
// 클라우드 자리: data/users/<내 id>/<키> (본인만 보임). 같은 키는 더 최근에 저장된 쪽을 쓴다.
const SYNC = /^pharmacy-tycoon-/;            // 이 이름으로 시작하는 저장만 클라우드에 올린다
const TIMES = 'pharmacy-tycoon-times';       // 키마다 마지막 저장 시각 (클라우드와 비교용, 이것은 올리지 않음)
const mem = {};
const lsOk = (() => { try { localStorage.setItem('pt-test', '1'); localStorage.removeItem('pt-test'); return true; } catch (e) { return false; } })();
const lsGet = k => { try { return lsOk ? localStorage.getItem(k) : null; } catch (e) { return null; } };
const lsSet = (k, v) => { try { if (lsOk) v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };

let times = {}; try { times = JSON.parse(lsGet(TIMES)) || {}; } catch (e) {}
let db = null, base = null;                  // 클라우드 연결 (없으면 null)
// 휴대폰 앱: 브라우저 저장은 아이폰이 공간이 모자랄 때 지울 수 있어서, 기기 저장소(Preferences)에도 함께 저장한다
const NATIVE = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.Preferences : null;
let where = lsOk ? 'local' : 'none';         // 'cloud' | 'local' | 'none' (슬롯 화면에 표시)
const listeners = [];
const pending = {}, busy = {};

export const store = {
  get(k) { return k in mem ? mem[k] : lsGet(k); },
  set(k, v) { mem[k] = v; lsSet(k, v); if (NATIVE) (v === null ? NATIVE.remove({ key: k }) : NATIVE.set({ key: k, value: v })).catch?.(() => {}); if (SYNC.test(k)) { times[k] = Date.now(); lsSet(TIMES, JSON.stringify(times)); push(k); } },
  del(k) { store.set(k, null); },
  where: () => where,
  // 클라우드에서 더 최근 저장을 받아 오면 알려 줌 (슬롯 화면 새로 그리기)
  onChange(f) { listeners.push(f); },
  ready: null,
};

// 1초 안에 여러 번 저장하면 마지막 것 하나만 올린다. 한 키에 한 번에 하나씩
function push(k) {
  if (!db) return;
  clearTimeout(pending[k]);
  pending[k] = setTimeout(async () => {
    if (busy[k]) return push(k);
    busy[k] = true;
    try {
      const v = store.get(k), ref = db.doc(base + docId(k));
      if (v === null) await ref.delete(); else await ref.set({ v, at: times[k] || Date.now() });
      where = 'cloud';
    } catch (e) { where = lsOk ? 'local' : 'none'; }
    busy[k] = false;
  }, 1000);
}
const docId = k => k.replace(SYNC, '');

async function connect() {
  for (let i = 0; i < 30 && !window.claude?.use; i++) await new Promise(r => setTimeout(r, 100));   // claude.ai 밖(내 컴퓨터 시험)에서는 없음
  if (!window.claude?.use) return;
  const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
  if (!d || !u) return;
  const id = await u.id();
  if (!id) return;
  base = 'data/users/' + id + '/';
  const snap = await d.collection('data/users/' + id).get();
  let changed = false;
  for (const doc of snap.docs) {
    const x = doc.data(), k = 'pharmacy-tycoon-' + doc.id;
    if (!x || typeof x.v !== 'string' && x.v !== null) continue;
    if ((x.at || 0) > (times[k] || 0)) { mem[k] = x.v; lsSet(k, x.v); times[k] = x.at; changed = true; }
  }
  lsSet(TIMES, JSON.stringify(times));
  db = d; where = 'cloud';
  // 이 기기에만 있는(또는 더 최근인) 저장은 클라우드로 올린다
  const local = new Set(Object.keys(times));
  try { for (let i = 0; i < localStorage.length; i++) local.add(localStorage.key(i)); } catch (e) {}
  for (const k of local) if (SYNC.test(k) && k !== TIMES && store.get(k) !== null) {
    times[k] = times[k] || 1;   // 클라우드 저장을 만들기 전의 오래된 저장
    const doc = snap.docs.find(s => 'pharmacy-tycoon-' + s.id === k);
    if (!doc || (doc.data().at || 0) < times[k]) push(k);
  }
  if (changed) listeners.forEach(f => f());
}

// 앱: 기기 저장소에 있는 것을 먼저 읽고, 브라우저 저장에만 있는 것은 기기 저장소로 옮긴다
async function nativeLoad() {
  const { keys } = await NATIVE.keys();
  for (const k of keys) { const { value } = await NATIVE.get({ key: k }); if (value !== null && value !== undefined) { mem[k] = value; lsSet(k, value); } }
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!keys.includes(k)) await NATIVE.set({ key: k, value: localStorage.getItem(k) }); } } catch (e) {}
  where = 'device';
}

// 클라우드 응답은 10초까지만 기다린다 (그 뒤에 와도 반영은 함)
store.ready = NATIVE ? nativeLoad().catch(() => {}) : Promise.race([connect().catch(() => {}), new Promise(r => setTimeout(r, 10000))]);
