/* 현장 기록지 공통 동작 (2026-12-04). 대표가 부동산에 다녀오며 휴대폰으로 적는 페이지들이 함께 쓴다.
   - 고르기 칸: data-radio / data-check (data-other="1" 이면 직접 적기 칸) 에 data-opts="가|나|다".
   - 질문마다 data-t="m2" 처럼 인터뷰 지도 주제 id 를 달면, 보낼 때 payload.topics 에 {질문: 주제} 로 같이 간다 (지도 칸별 정리용).
   - 적는 대로 이 기기에 저장. 보내면 presurveys 에 넣기만 한다 (로그인 없이 넣기만, 읽기는 관리자만. SQL 002·013).
     관리자 화면 설문 응답의 "그 밖의 답"에 질문 문장 그대로 나온다.
   - 부동산 여러 곳을 다니므로, 보낸 뒤 "다음 부동산 새로 적기"로 비우고 다시 쓴다. */
{
const URL_ = 'https://ovfwranulqnuxtwuqqdw.supabase.co', KEY = 'sb_publishable_mBt4vdtprHIskTYw4jxuEg_lxl5XgEA';
const form = document.getElementById('f');
const WHO = form.dataset.who, STORE = 'jc-iv-' + WHO, LABEL = form.dataset.label;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let n = 0;
const opt = (type, name, v) => { const id = 'o' + (++n); return '<label for="' + id + '"><input type="' + type + '" id="' + id + '" name="' + esc(name) + '" value="' + esc(v) + '">' + esc(v) + '</label>'; };
for (const q of $$('[data-radio]')) q.insertAdjacentHTML('beforeend', '<div class="opts" role="radiogroup">' + q.dataset.opts.split('|').map((v) => opt('radio', q.dataset.radio, v)).join('') + '</div>'
  + (q.dataset.other ? '<input class="other" type="text" maxlength="200" name="' + esc(q.dataset.radio) + ' (그 밖)" placeholder="그 밖에 (직접 적기)">' : ''));
for (const q of $$('[data-check]')) q.insertAdjacentHTML('beforeend', '<div class="opts">' + q.dataset.opts.split('|').map((v) => opt('checkbox', q.dataset.check, v)).join('') + '</div>'
  + (q.dataset.other ? '<input class="other" type="text" maxlength="200" name="' + esc(q.dataset.check) + ' (그 밖)" placeholder="그 밖에 (직접 적기)">' : ''));

/* 질문 → 지도 주제 */
const TOPIC = {};
for (const q of $$('.q[data-t]')) for (const el of $$('input,textarea', q)) if (el.name) TOPIC[el.name] = q.dataset.t;

function answers() {
  const a = {};
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.type === 'radio' || el.type === 'checkbox') { if (el.checked) a[el.name] = a[el.name] ? a[el.name] + '|' + el.value : el.value; }
    else if (el.value.trim()) a[el.name] = el.value.trim();
  }
  return a;
}
function progress() {
  const qs = $$('.q', form), done = qs.filter((q) => $$('input,textarea', q).some((el) => (el.type === 'radio' || el.type === 'checkbox') ? el.checked : el.value.trim())).length;
  $('#pg').textContent = done + ' / ' + qs.length; $('#pgb').style.width = (100 * done / qs.length) + '%';
}
let t = 0;
function save() { clearTimeout(t); t = setTimeout(() => { try { localStorage.setItem(STORE, JSON.stringify({ a: answers(), at: Date.now() })); $('#sv').textContent = '저장됨'; } catch (e) { $('#sv').textContent = ''; } }, 400); progress(); }
function load() {
  let s; try { s = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { s = null; }
  if (!s || !s.a) return;
  for (const el of form.elements) {
    if (!el.name || !(el.name in s.a)) continue;
    const v = s.a[el.name];
    if (el.type === 'radio' || el.type === 'checkbox') el.checked = String(v).split('|').includes(el.value); else el.value = v;
  }
}
form.addEventListener('input', save); form.addEventListener('change', save);
/* 한 동 세기 (칸이 있는 페이지만): 샷시 새것인 집 = 올수리한 집, 나머지 = 앞으로 올수리할 수 있는 집 (우리 시장) */
function countBlock() {
  const g = (id) => document.getElementById(id); if (!g('c_all')) return;
  const v = (id) => Number(g(id) && g(id).value) || 0;   // 12-08: 둘째·셋째 동까지 합쳐 센다 (칸이 없는 페이지는 0)
  const all = v('c_all') + v('c_all2') + v('c_all3'), nw = v('c_new') + v('c_new2') + v('c_new3'), tot = Number(g('c_total').value) || 0, r = all ? Math.round(100 * nw / all) : 0;
  g('c_rate').value = all ? '올수리 ' + r + '% · 아직 안 된 집 ' + (all - nw) + '세대 (' + (100 - r) + '%)' : '';
  g('c_market').value = all && tot ? '단지에서 아직 올수리 안 된 집 약 ' + Math.round(tot * (all - nw) / all).toLocaleString('ko-KR') + '세대' : '';
}
form.addEventListener('input', countBlock, true); form.addEventListener('change', countBlock, true);
const day = $('input[type=date]', form);
load();
countBlock();
if (day && !day.value) day.value = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
progress();

const m = $('#msg'), go = $('#go'), fresh = $('#fresh');
fresh.onclick = () => {
  if (!confirm('지금 적은 것을 지우고 새로 적을까요? 보내지 않은 내용은 사라집니다.')) return;
  form.reset(); try { localStorage.removeItem(STORE); } catch (e) { /* 저장 못 함 */ }
  if (day) day.value = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  form.dispatchEvent(new Event('change'));
  m.className = 'msg'; go.textContent = '기록 보내기'; progress(); window.scrollTo(0, 0);
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const a = answers();
  if (Object.keys(a).length < 4) { m.className = 'msg err'; m.textContent = '거의 비어 있습니다. 들은 것을 몇 가지라도 적고 보내 주세요.'; return; }
  go.disabled = true; go.textContent = '보내는 중…';
  const cid = 'iv-' + WHO + '-' + Date.now().toString(36);
  const topics = {}; for (const k of Object.keys(a)) if (TOPIC[k]) topics[k] = TOPIC[k];
  const where = a[form.dataset.placeKey] || '';
  const rec = { client_id: cid, name: ('[' + LABEL + '] ' + (a['적는 사람'] || '대표')).slice(0, 60), phone: '현장 기록', complex: (where || LABEL).slice(0, 120), home_type: null, unit: null,
    payload: { kind: 'interview', id: cid, who: WHO, from: 'interview-' + WHO, sent_at: new Date().toISOString(), ans: a, topics, note: a['느낀 점'] || '' } };
  try {
    const r = await fetch(URL_ + '/rest/v1/presurveys', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(rec) });
    if (!r.ok) throw new Error(r.status);
    m.className = 'msg ok'; m.textContent = '보냈습니다. 관리자 화면 설문 응답에서 볼 수 있습니다. 다른 부동산에 가시면 아래 "다음 부동산 새로 적기"를 누르세요.';
    go.textContent = '고쳐서 다시 보내기'; go.disabled = false;
  } catch (err) {
    m.className = 'msg err'; m.textContent = '보내지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요. 적은 것은 이 휴대폰에 남아 있습니다.';
    go.textContent = '기록 보내기'; go.disabled = false;
  }
});
}
