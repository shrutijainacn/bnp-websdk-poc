// ===== Bank - simulated session & tracking =====
var SITE = { name: 'Bank',   bankName: 'bank', bankType: 'retail', ikpi: 'IKPI-100256', ter: 'TER-BANK-001' };
var Bank = {
  key: 'loggedIn_' + SITE.name,
  isLoggedIn: function () { return sessionStorage.getItem(this.key) === 'true'; },
  login: function () { sessionStorage.setItem(this.key, 'true'); },
  logout: function () { sessionStorage.removeItem(this.key); }
};


window.digitalData = window.digitalData || {};

// Safe wrapper: fires the Adobe Tags direct call rule if Tags is loaded
function satTrack(rule) {
  if (window._satellite && typeof _satellite.track === 'function') { _satellite.track(rule); }
  else { console.log('[_satellite not loaded] _satellite.track("' + rule + '")'); }
  log(rule);
}

function log(rule) {
  window.__dlLog = window.__dlLog || [];
  window.__dlLog.push({ rule: rule, digitalData: JSON.parse(JSON.stringify(digitalData)) });
  var d = document.getElementById('dl');
  if (d) d.textContent = window.__dlLog.map(function (x) { return '_satellite.track("' + x.rule + '")\n' + JSON.stringify(x.digitalData, null, 1); }).join('\n\n');
}

// ---- Page load ----
function pageLoad(cfg) {
  if (cfg.auth === 'post' && !Bank.isLoggedIn()) {
    location.href = 'login.html?returnUrl=' + location.pathname.split('/').pop(); return;
  }
  if (new URLSearchParams(location.search).has('debug')) document.getElementById('dl').style.display = 'block';

  digitalData.page = { pageName: cfg.pageName, siteSection: cfg.siteSection, pageType: cfg.pageType, bankName: SITE.bankName,
    bankType: SITE.bankType };
  if (cfg.auth === 'post') {
    digitalData.user = { ikpi: SITE.ikpi, ter: SITE.ter };
  } else {
    delete digitalData.user;
  }
  delete digitalData.link;
  satTrack('page_track');

  var b = document.getElementById('state');
  if (b) b.textContent = Bank.isLoggedIn() ? 'Logged in' : 'Logged out';

   // ---- Link / button click (works for content injected later, e.g. banners) ----
  if (!window.__clickBound) {
    window.__clickBound = true;
    document.addEventListener('click', function (e) {
      var el = e.target.closest('a, button');
      if (!el) return;
      var regionEl = el.closest('[data-region]');
      digitalData.link = {
        linkName: el.getAttribute('data-link-name') || el.textContent.trim(),
        linkRegion: regionEl ? regionEl.getAttribute('data-region') : 'body',
        linkURL: el.tagName === 'A' ? el.href : location.href
      };
      satTrack('link_track');
    });
  }
}

function doLogout() { Bank.logout(); location.href = 'logout.html'; }
