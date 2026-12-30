/* 홈페이지 방문·버튼 세기 + 차주용 광고 랜딩 (2026-11-25, 시안 20261125_홈페이지_당근유입_v02, 사장님 "만들어")
 * - 방문: 꼬리표(?src=)별로 브라우저마다 하루 한 번 '/site…' 화면으로 센다(개인정보 없이 숫자만, 기존 유입 통계 표).
 * - 버튼: data-click="driver|shipper" 를 누르면 '/site/click/…' 로 하루 한 번.
 * - 랜딩: 꼬리표의 대상(관리자 '유입 링크'에서 정함)이 차주면 <html class="drv"> — 차주 카드 먼저·강조.
 *   화주면 <html class="shp"> — 화주 제목·화주 카드 강조, 차주 카드는 그대로(12/10 사장님 "만들어").
 * 서버 주소·공개 키는 게시할 때 채운다(저장소에는 자리표시만). 비어 있으면 아무것도 안 한다. */
(function () {
  var SB = 'https://yzlocrwxnsskmxipnlss.supabase.co';
  var KEY = 'sb_publishable_CgtVZ5Eohsvg3K0U87SiIA_Il8fUR-W';
  var me = document.currentScript;
  var page = (me && me.getAttribute('data-page')) || '/site';
  var def = (me && me.getAttribute('data-default')) || 'site';
  var on = SB.indexOf('__') !== 0 && KEY.indexOf('__') !== 0;
  var s = '';
  try {
    s = (new URLSearchParams(location.search).get('src') || '').toLowerCase();
  } catch (e) {}
  if (!/^[a-z0-9_]{1,40}$/.test(s)) s = def;

  // AI·검색 유입(시안 20261230): 광고 꼬리표나 광고 값이 없을 때만 utm_source·이전 사이트 이름으로 나눈다.
  // 광고 판정에 쓰는 s 는 바꾸지 않는다. 이전 사이트 주소 전체는 저장하지도 보내지도 않고 아래 이름만 센다.
  var OWN = ['', 'site', 'beta', 'guide', def];
  var isOwn = function (x) {
    return OWN.indexOf(x) >= 0;
  };
  var via = '';
  try {
    (function () {
      var q = new URLSearchParams(location.search);
      if (q.has('test') || !isOwn(s)) return;
      if (['NaPm', 'n_ad_group', 'n_keyword_id', 'n_ad', 'n_media', 'gclid', 'gbraid', 'wbraid', 'fbclid'].some(function (k) { return q.has(k); })) return;
      var LIST = [
        [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/, 'ai_chatgpt'],
        [/^gemini\.google\.com$/, 'ai_gemini'],
        [/(^|\.)perplexity\.ai$/, 'ai_perplexity'],
        [/^copilot\.microsoft\.com$/, 'ai_copilot'],
        [/^claude\.ai$/, 'ai_claude'],
        [/^(m\.)?search\.naver\.com$/, 'organic_naver'],
        [/^(www\.)?google\.(com|co\.kr)$/, 'organic_google'],
        [/^(www\.)?bing\.com$|^(m\.)?search\.daum\.net$/, 'organic_etc'],
      ];
      var find = function (h) {
        for (var i = 0; i < LIST.length; i++) if (LIST[i][0].test(h)) return LIST[i][1];
        return '';
      };
      var host = '';
      try {
        host = document.referrer ? new URL(document.referrer).hostname : '';
      } catch (e) {}
      via = find((q.get('utm_source') || '').toLowerCase()) || find(host);
      if (via) sessionStorage.setItem('gh_via', via);
      else if (host && host === location.hostname) via = sessionStorage.getItem('gh_via') || ''; // 같은 탭에서 다음 쪽으로 넘어간 경우
    })();
  } catch (e) {}
  var cnt = via || s; // 방문 수를 셀 이름
  var d = new Date();
  var day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();

  function rpc(fn, args, keep) {
    if (!on) return Promise.resolve(null);
    var req;
    try {
      req = fetch(SB + '/rest/v1/rpc/' + fn, {
        method: 'POST',
        keepalive: !!keep,
        headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify(args),
      });
    } catch (e) {
      return Promise.resolve(null);
    }
    return req
      .then(function (r) {
        return r.ok && r.status !== 204 ? r.json() : null;
      })
      .catch(function () {
        return null;
      });
  }
  function once(path, keep) {
    var k = 'ghv|' + cnt + '|' + path + '|' + day;
    try {
      if (localStorage.getItem(k)) return;
      localStorage.setItem(k, '1');
    } catch (e) {}
    rpc('track_visit', { p_src: cnt, p_path: path }, keep);
  }

  once(page);

  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('[data-click]') : null;
    if (a) once('/site/click/' + a.getAttribute('data-click'), true);
  });

  // 광고가 주소에 붙여 준 값(12/28 구글 추가). 네이버는 n_*, 구글은 최종 URL 접미사 g_*(꼬리표가 google_sa 일 때만).
  // 안 온 값은 빈칸 = 미확인. 값 자리표가 그대로 온 것({keyword} 등)도 버린다
  function adParams(q) {
    var v = function (k) {
      var x = q.get(k) || '';
      return /[{}]/.test(x) ? '' : x;
    };
    var ci = '';
    v('NaPm').split('|').forEach(function (p) {
      if (p.indexOf('ci=') === 0) ci = p.slice(3, 203);
    });
    if (s !== 'google_sa')
      return { click: ci, group: v('n_ad_group'), keywordId: v('n_keyword_id'), keyword: v('n_keyword'), query: v('n_query'), ad: v('n_ad'), rank: v('n_rank'), media: v('n_media'), campaignType: v('n_campaign_type'), campaign: '', match: '', clickId: '' };
    var kwd = v('g_target').match(/kwd-\d+/); // {targetid} 는 'aud-1:kwd-2' 처럼 묶여 올 수 있다
    return { click: v('gclid'), group: v('g_group'), keywordId: kwd ? kwd[0] : '', keyword: v('g_keyword'), query: '', ad: v('g_ad'), rank: '', media: '', campaignType: '', campaign: v('g_campaign'), match: v('g_match'), clickId: v('gclid') };
  }

  // 네이버 검색광고 키워드별 숫자(12/28 사장님 "개발 시작해", docs/planning/AD_TRACKING_PLAN.md 0번):
  // 화주 소개 페이지에서만. 방문·전화·가입·운임 조회 누름을 광고그룹·키워드별 '숫자만' 센다.
  // 방문자 번호·클릭 식별값·실제 검색어는 서버로 보내지 않는다(클릭 식별값은 이 브라우저 안에서 새로고침 거르는 데만 씀).
  // 무엇이 실패해도 화면·전화·이동은 그대로다.
  try {
    (function () {
      if (page !== '/site/beta/shipper') return;
      var q = new URLSearchParams(location.search);
      if (q.has('test')) return;
      var ap = adParams(q);
      var g = ap.group;
      var kid = ap.keywordId;
      var word = ap.keyword.slice(0, 100);
      if (!g && !kid && !word && !q.get('NaPm') && s !== 'naver_sa' && s !== 'google_sa') return;
      var ci = ap.click;
      // 같은 광고 클릭의 새로고침·뒤로 가기는 한 번만. 클릭 식별값이 없으면 같은 키워드는 하루 한 번
      var visit = ci || day + '|' + g + '|' + kid;
      var seen = [];
      try {
        seen = JSON.parse(localStorage.getItem('gh_adkw') || '[]');
      } catch (e) {}
      if (!Array.isArray(seen)) seen = [];
      var count = function (kind) {
        var id = visit + '|' + kind;
        if (seen.indexOf(id) >= 0) return;
        seen.push(id);
        seen = seen.slice(-60);
        try {
          localStorage.setItem('gh_adkw', JSON.stringify(seen));
        } catch (e) {}
        rpc(
          'track_ad_keyword',
          {
            p_kind: kind,
            p_src: s === def ? '' : s,
            p_group: g,
            p_keyword_id: kid,
            p_keyword: word,
            p_media: ap.media,
            p_device: /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'm' : 'p',
          },
          true
        );
      };
      count('visit');
      document.addEventListener(
        'click',
        function (ev) {
          try {
            var t = ev.target;
            if (!t || !t.closest) return;
            if (t.closest('#fq-go')) return count('quote_click');
            var a = t.closest('a[href]');
            if (!a) return;
            if (a.protocol === 'tel:') count('phone_click');
            else if (a.hostname === 'app.ghdirect.co.kr' && a.pathname.indexOf('/join/shipper') === 0) count('signup_click');
          } catch (e) {}
        },
        true
      );
    })();
  } catch (e) {}

  // 광고 방문 기록(처리방침 2027-01-05 시행, AD_TRACKING_PLAN 1단계): 광고로 온 방문만, 서버가 '기록 중'이라고 답할 때만
  // 임의의 방문 번호를 만들어 이 브라우저에 둔다. 그 전에는 번호를 만들지도 광고 값을 보내지도 않는다.
  var adV = '';
  try {
    (function () {
      if (page !== '/site/beta/shipper') return;
      var q = new URLSearchParams(location.search);
      if (q.has('test')) return;
      var isAd = !!(q.get('n_ad_group') || q.get('n_keyword_id') || q.get('NaPm')) || s !== def;
      var src = s !== def ? s : 'naver_sa';
      var KEEP = 90 * 864e5;
      var old = '';
      try {
        var st = JSON.parse(localStorage.getItem('gh_ad_v') || 'null');
        if (st && /^[0-9a-f-]{36}$/.test(st.v) && Date.now() - st.at < KEEP) old = st.v;
      } catch (e) {}
      if (!isAd && !old) return;
      if (!window.crypto || !crypto.randomUUID) return;
      var ready = false;
      var wait = [];
      var send = function (kind) {
        if (ready) rpc('ad_event', { p_visitor: adV, p_kind: kind }, true);
        else wait.push(kind);
      };
      rpc('ad_tracking_on', { p_src: isAd ? src : '' }).then(function (on2) {
        if (on2 !== true) return;
        var id = old || crypto.randomUUID();
        try {
          localStorage.setItem('gh_ad_v', JSON.stringify({ v: id, at: Date.now() }));
        } catch (e) {
          return; // 저장이 막힌 브라우저는 기록하지 않는다
        }
        var go = function () {
          adV = id;
          ready = true;
          wait.splice(0).forEach(send);
          tagLinks();
        };
        if (!isAd) {
          go();
          return send('revisit');
        }
        var ap = adParams(q);
        rpc('ad_visit', {
          p_visitor: id,
          p: {
            src: src,
            click: ap.click || day + '|' + src + '|' + ap.group + '|' + ap.keywordId,
            group: ap.group,
            keywordId: ap.keywordId,
            keyword: ap.keyword,
            query: ap.query,
            ad: ap.ad,
            rank: ap.rank,
            media: ap.media,
            campaignType: ap.campaignType,
            campaign: ap.campaign,
            match: ap.match,
            clickId: ap.clickId,
            device: /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'm' : 'p',
            path: '/beta/shipper',
          },
        }, true).then(function (ok) {
          if (ok === true) go();
        });
      });
      document.addEventListener('click', function (ev) {
        try {
          var t = ev.target;
          if (!t || !t.closest) return;
          if (t.closest('#fq-go')) return send('quote_click');
          var a = t.closest('a[href]');
          if (!a) return;
          if (a.protocol === 'tel:') send('phone_click');
          else if (a.hostname === 'app.ghdirect.co.kr' && a.pathname.indexOf('/join/shipper') === 0) send('signup_click');
        } catch (e) {}
      }, true);
    })();
  } catch (e) {}

  // 네이버 전환추적(12/29): 네이버 광고 클릭값(NaPm)이 붙어 온 방문만, 서버가 공통키를 줄 때만 도구를 부른다.
  // 가입·접수·운임 조회 완료는 다이렉트 웹(src/lib/naver-conv.ts)이 보낸다. 실패해도 화면·전화·이동은 그대로.
  var nvOn = false;
  try {
    (function () {
      if (page !== '/site/beta/shipper') return;
      var q = new URLSearchParams(location.search);
      if (q.has('test') || !/(^|\|)tr=/.test(q.get('NaPm') || '')) return;
      rpc('naver_conv_config', {}).then(function (cfg) {
        if (!cfg || !cfg.key) return;
        nvOn = true;
        tagLinks();
        var tries = 0;
        var load = function () {
          tries++;
          var j = document.createElement('script');
          j.async = true;
          j.src = 'https://wcs.naver.net/wcslog.js';
          j.onload = function () {
            try {
              window.wcs_add = window.wcs_add || {};
              window.wcs_add.wa = cfg.key;
              window.wcs.inflow('ghdirect.co.kr'); // app.ghdirect.co.kr 와 광고 쿠키를 같이 쓴다
              window.wcs_do();
            } catch (e) {}
          };
          j.onerror = function () {
            if (tries < 3) setTimeout(load, 1500 * tries);
          };
          document.head.appendChild(j);
        };
        load();
        if (!cfg.extra) return;
        var called = false;
        document.addEventListener('click', function (ev) {
          try {
            var a = ev.target && ev.target.closest ? ev.target.closest('a[href^="tel:"]') : null;
            if (!a || called || !window.wcs || !window.wcs.trans) return;
            called = true; // 한 번 연 화면에서 한 번만
            window.wcs.trans({ type: 'custom002' });
          } catch (e) {}
        }, true);
      });
    })();
  } catch (e) {}

  if (page === '/site' && s !== def) {
    var ck = 'ghaud|' + s;
    var apply = function (aud) {
      if (aud === 'driver') document.documentElement.classList.add('drv');
      if (aud === 'shipper') document.documentElement.classList.add('shp');
    };
    try {
      apply(sessionStorage.getItem(ck));
    } catch (e) {}
    rpc('site_landing', { p_src: s }).then(function (r) {
      var aud = r && r.audience;
      if (!aud) return;
      try {
        sessionStorage.setItem(ck, aud);
      } catch (e) {}
      apply(aud);
    });
  }
  // 출처 넘기기(12/18 사장님 "고쳐"): 광고로 들어와 가입·앱 설치로 넘어갈 때 꼬리표가 빠져 '꼬리표 없음'으로 세던 것.
  // 처음 들어온 꼬리표를 이 사이트에서도 30일 기억 → 앱(app.ghdirect.co.kr) 링크엔 ?src=, Play 스토어 링크엔 referrer(utm_source)를 붙인다.
  var tag = s;
  try {
    var kept = JSON.parse(localStorage.getItem('gh_site_src') || 'null');
    if (kept && kept.src && Date.now() - kept.at < 30 * 864e5) tag = kept.src;
    else if (s !== def) localStorage.setItem('gh_site_src', JSON.stringify({ src: s, at: Date.now() }));
  } catch (e) {}
  // 12/28: src 는 '이번 방문'의 꼬리표, 기억한 처음 꼬리표는 fsrc 로 따로 넘긴다.
  // (전에는 처음 꼬리표를 src 에 덮어써서, 광고로 한 번 온 브라우저가 나중에 그냥 들어와도 네이버 광고 방문으로 세졌다)
  function withSrc(href) {
    try {
      var u = new URL(href, location.href);
      var cur = u.searchParams.get('src');
      if (u.hostname === 'app.ghdirect.co.kr') {
        if (via && isOwn(cur || '')) u.searchParams.set('src', via);
        else if (!cur) u.searchParams.set('src', s);
        if (tag !== def && tag !== s) u.searchParams.set('fsrc', tag);
        // 방문 번호는 누른 시각과 함께 넘긴다(다이렉트 웹은 30분 안에 연 것만 받는다 — 주소를 남에게 보내도 섞이지 않게)
        if (nvOn) u.searchParams.set('nv', Date.now().toString(36));
        if (adV) u.searchParams.set('av', adV + '.' + Date.now().toString(36));
      } else if (u.hostname === 'play.google.com' && !u.searchParams.get('referrer'))
        u.searchParams.set('referrer', 'utm_source=' + cnt + '&utm_medium=ghdirect_site' + (tag !== def && tag !== s ? '&utm_content=first_' + tag : ''));
      else return href;
      return u.toString();
    } catch (e) {
      return href;
    }
  }
  window.ghWithSrc = withSrc; // 링크가 아닌 버튼(운임 조회)이 쓴다
  function tagLinks() {
    var as = document.querySelectorAll('a[href]');
    for (var i = 0; i < as.length; i++) {
      var h = as[i].getAttribute('href');
      var n = withSrc(h);
      if (n !== h) as[i].setAttribute('href', n);
    }
  }
  tagLinks();
  document.addEventListener('DOMContentLoaded', tagLinks);
  // 다른 스크립트가 나중에 주소를 바꿔도(아이폰 스토어 등) 누르는 순간 한 번 더
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (a) {
      var h = a.getAttribute('href');
      var n = withSrc(h);
      if (n !== h) a.setAttribute('href', n);
    }
  }, true);
})();
