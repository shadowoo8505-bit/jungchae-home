/* 인터뷰 페이지 공용: 취향 찾기 체험 (2026-12-07, c45f618d 페이지의 것을 떼어 냄).
   상담도구(rust/sangdam-app/ui/taste.js)의 흐름을 줄인 것. 사진은 상담도구 취향 세트(data/taste.json)의 검수된 거실 사진 16장
   (스타일 판정 8가지 x 2장, 720x540 webp). 저작권은 각 업체에 있어 사진마다 "참고 사진 · 업체" 로 출처를 밝힌다 (12-04 고문 결정).
   쓰는 법: 페이지에 <div class="demo" id="demo"></div> 를 두고 이 파일을 부른다. 다 고르면 window.jcTaste = {done, say} 가 채워지고
   form#f 에 change 를 보내 페이지의 자동 저장이 돈다. 페이지의 answers() 가 jcTaste.say 를 '취향 찾기 체험 결과' 로 담는다.
   넣기: python 배포도구/인터뷰_기본구역_넣기.py <페이지 id> */
(() => {
if (!document.getElementById('demo')) return;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LOOK = {"a": {"say": "군더더기 없이 깔끔한 화이트", "why": "클린 화이트 바탕, 곡선, 아트월, 대형 타일"}, "b": {"say": "선이 단정한 모던 미니멀", "why": "그레이지 뉴트럴 바탕, 곡선, 유리 소재, 부드러운 패브릭"}, "c": {"say": "나무결이 따뜻한 내추럴", "why": "크림 아이보리 바탕, 밝은 우드, 부드러운 패브릭, 식물"}, "d": {"say": "덜어 내고 낮게 앉힌 재팬디", "why": "크림 아이보리 바탕, 부드러운 패브릭, 밝은 우드, 식물"}, "e": {"say": "호텔처럼 고급스러운 마감", "why": "모카·카라멜의 웜톤 바탕, 숨긴 간접조명, 곡선, 부드러운 패브릭"}, "f": {"say": "어둡고 시크한 분위기", "why": "딥 차콜 바탕, 손에 잡히는 소재감, 대리석·스톤, 아트월"}, "g": {"say": "월넛 가구의 미드센추리", "why": "모카·카라멜의 웜톤 바탕, 색 포인트, 펜던트 조명, 부드러운 패브릭"}, "h": {"say": "색으로 힘을 준 공간", "why": "그레이지 뉴트럴 바탕, 색 포인트, 대형 타일, 곡선"}};
const SRC = {"a1": "일하다디자인", "a2": "무아공간", "b1": "무아공간", "b2": "로멘토디자인", "c1": "무아공간", "c2": "로멘토디자인", "d1": "일하다디자인", "d2": "무아공간", "e1": "아울디자인", "e2": "일하다디자인", "f1": "일하다디자인", "f2": "무아공간", "g1": "무아공간", "g2": "로멘토디자인", "h1": "817디자인스페이스", "h2": "로멘토디자인"};
// 닮은 분위기 (a 화이트깔끔, b 모던미니멀, c 내추럴우드, d 재팬디, e 호텔럭셔리, f 다크시크, g 미드센추리, h 컬러포인트)
const NEAR = { a: ['b', 'd', 'e'], b: ['a', 'f', 'e'], c: ['d', 'g', 'a'], d: ['c', 'a', 'g'], e: ['b', 'f', 'a'], f: ['e', 'b', 'g'], g: ['c', 'h', 'f'], h: ['g', 'c', 'a'] };
const D = { r: 0, picks: [], shown: [], seen: new Set(), done: false, say: '' };
const IMG = (id) => '../taste/' + id + '.webp';
const josa = (w) => ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '을' : '를');
function shuffle(a) { return a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]); }
const fresh = (k) => [k + '1', k + '2'].find((id) => !D.seen.has(id));
function drawDemo() {
  const el = $('#demo');
  if (D.done) {
    const last = D.picks[2][0], first = D.picks[0][0], mid = D.picks[1][0];
    const keep = new Set([first, mid, last]).size === 1;
    el.innerHTML = '<div class="step">정리</div><div class="res"><img src="' + IMG(D.picks[2]) + '" alt="" style="width:100%;border-radius:8px;margin-bottom:10px"><b>거실은 ' + esc(LOOK[last].say) + '</b>'
      + '<p style="margin:8px 0 0">' + (keep ? '세 번 모두 같은 분위기를 고르셨습니다. 취향이 뚜렷한 편입니다.' : '처음에는 ' + esc(LOOK[first].say) + ', 두 번째는 ' + esc(LOOK[mid].say) + josa(LOOK[mid].say) + ' 고르셨고, 마지막에 이쪽으로 좁혀졌습니다.') + '</p>'
      + '<p style="margin:8px 0 0">이 거실의 포인트: ' + esc(LOOK[last].why) + '.</p>'
      + '<p style="margin:8px 0 0;font-size:14px;color:var(--sub)">실제 상담에서는 거실·주방·침실·욕실마다 이렇게 고르고, 고른 사진의 색·나무 톤·소재·조명을 모아 공간별 정리와 자재 샘플 목록을 만듭니다.</p></div>'
      + '<div class="row"><button type="button" class="btn line" id="again">다시 해 보기</button></div>';
    $('#again').onclick = () => { Object.assign(D, { r: 0, picks: [], shown: [], seen: new Set(), done: false, say: '' }); drawDemo(); tell(); };
    return;
  }
  let set;
  if (D.r === 0) set = ['a1', 'c1', 'e1', 'f1'];
  else if (D.r === 1) {
    const p = D.picks[0][0];
    const far = shuffle(Object.keys(LOOK).filter((k) => k !== p && !NEAR[p].includes(k)))[0];
    set = shuffle([fresh(p), fresh(NEAR[p][0]), fresh(NEAR[p][1]), fresh(far)].filter(Boolean));
  } else {
    const x = D.picks[1][0], extra = [...NEAR[x], ...NEAR[D.picks[0][0]], ...Object.keys(LOOK)].map(fresh).find(Boolean);
    set = [...new Set([D.picks[0], D.picks[1], extra])].filter(Boolean);
  }
  set.forEach((id) => D.seen.add(id));
  D.shown[D.r] = set;
  const ask = ['서로 다른 분위기 넷입니다. 가장 끌리는 거실을 골라 주세요.', '방금 고르신 것과 닮은 사진들에 다른 분위기 하나를 섞었습니다. 다시 골라 보세요.', '결승입니다. 앞에서 고르신 두 장과 새로 한 장. 마지막으로 하나만.'][D.r];
  el.innerHTML = '<div class="step">' + (D.r + 1) + ' / 3 번째 고르기</div><div class="ask">' + ask + '</div><div class="rooms' + (set.length === 3 ? ' three' : '') + '">'
    + set.map((id) => '<button type="button" class="room" data-k="' + id + '"><img src="' + IMG(id) + '" alt="' + esc(LOOK[id[0]].say) + '" width="360" height="270"><span>' + esc(LOOK[id[0]].say) + '</span><small class="src">참고 사진 · ' + esc(SRC[id]) + '</small></button>').join('') + '</div>';
  for (const b of $$('.room', el)) b.onclick = () => {
    D.picks[D.r] = b.dataset.k; b.classList.add('on');
    setTimeout(() => { D.r++; if (D.r === 3) { D.done = true; D.say = D.picks.map((id) => LOOK[id[0]].say).join(' → '); } drawDemo(); if (D.done) tell(); }, 220);
  };
}

function tell() { window.jcTaste = { done: D.done, say: D.say }; const f = document.getElementById('f'); if (f) f.dispatchEvent(new Event('change')); }
window.jcTaste = { done: false, say: '' };
drawDemo();
})();
