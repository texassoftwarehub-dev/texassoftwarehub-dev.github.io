// IPTV Max — a shared playlist, read from the link's #fragment.
//
//   /iptvmax/p/#k=m3u&n=<name>&url=<m3u link>[&epg=<xmltv>]
//   /iptvmax/p/#k=xtream&n=<name>&s=<server>&u=<user>&p=<pass>[&epg=…]
//
// Made by the TV app's Library → Share (PlaylistShareLink.kt in IPTVMaxAndroid).
// The fragment never leaves this browser: GitHub Pages serves the page without
// it, and nothing here sends it anywhere — WhatsApp and the share sheet get it
// only when the person presses them. Everything goes in via textContent.
(function () {
  'use strict';

  // The TV app is live on Play (2026-11-05); the phone build shares its package. An empty one hides its button.
  var PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.iptvmax.android.tv';
  var APP_STORE_URL = '';

  function $(id) { return document.getElementById(id); }
  function show(id, on) { var el = $(id); if (el) el.hidden = !on; }
  function clip(s, n) { return (s || '').trim().slice(0, n); }

  if (PLAY_STORE_URL) { $('playstore').href = PLAY_STORE_URL; show('playstore', true); }
  if (APP_STORE_URL) { $('appstore').href = APP_STORE_URL; show('appstore', true); }

  var params = new URLSearchParams(location.hash.replace(/^#/, ''));
  var kind = (params.get('k') || '').toLowerCase();
  var name = clip(params.get('n'), 120) || 'Shared playlist';
  var epg = clip(params.get('epg'), 2000);

  var fields = [];
  if (kind === 'm3u') {
    var url = clip(params.get('url'), 4000);
    if (url) fields.push({ label: 'M3U link', value: url });
  } else if (kind === 'xtream') {
    var server = clip(params.get('s'), 500);
    var user = clip(params.get('u'), 200);
    var pass = (params.get('p') || '').slice(0, 200);
    if (server && user) {
      fields.push({ label: 'Server', value: server });
      fields.push({ label: 'Username', value: user });
      fields.push({ label: 'Password', value: pass, secret: true });
      // For apps that only take an M3U link — the same get.php IPTV Max asks for first.
      var base = /^https?:\/\//i.test(server) ? server : 'http://' + server;
      var m3u = base.replace(/\/+$/, '') + '/get.php?username=' + encodeURIComponent(user) +
        '&password=' + encodeURIComponent(pass) + '&type=m3u_plus&output=ts';
      fields.push({ label: 'As an M3U link', value: m3u, secret: true });
    }
  }
  if (fields.length && epg) fields.push({ label: 'TV guide (XMLTV)', value: epg });

  if (!fields.length) {
    document.title = 'Link not found · IPTV Max';
    $('title').textContent = 'This link is incomplete';
    $('subtitle').textContent = 'Ask whoever sent it to share it again from IPTV Max.';
    ['sendButtons', 'steps', 'warn'].forEach(function (id) { show(id, false); });
    return;
  }

  document.title = name + ' · IPTV Max';
  $('kind').textContent = kind === 'xtream' ? 'Xtream Codes playlist' : 'M3U playlist';
  $('title').textContent = name;
  $('subtitle').textContent = 'Shared from IPTV Max';
  $('warn').textContent = kind === 'xtream'
    ? 'This is a login. Whoever has it can watch as its owner, and many providers limit how many screens watch at once — share it only with people you trust.'
    : 'Whoever has this link can watch the playlist, and many providers limit how many screens watch at once — share it only with people you trust.';

  function copy(text, button) {
    function done() {
      var was = button.textContent;
      button.textContent = 'Copied';
      button.classList.add('done');
      setTimeout(function () { button.textContent = was; button.classList.remove('done'); }, 1400);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text) && done(); });
    } else if (fallbackCopy(text)) {
      done();
    }
  }

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    area.remove();
    return ok;
  }

  var list = $('fields');
  fields.forEach(function (f) {
    var row = document.createElement('div');
    row.className = 'field';
    var label = document.createElement('div');
    label.className = 'label';
    label.textContent = f.label;
    var value = document.createElement('div');
    value.className = 'value';
    value.textContent = f.secret ? '••••••••' : f.value;
    var actions = document.createElement('div');
    actions.className = 'actions';
    if (f.secret) {
      var reveal = document.createElement('button');
      reveal.type = 'button';
      reveal.className = 'mini';
      reveal.textContent = 'Show';
      reveal.addEventListener('click', function () {
        var hidden = reveal.textContent === 'Show';
        value.textContent = hidden ? f.value : '••••••••';
        reveal.textContent = hidden ? 'Hide' : 'Show';
      });
      actions.appendChild(reveal);
    }
    var copyButton = document.createElement('button');
    copyButton.type = 'button';
    copyButton.className = 'mini';
    copyButton.textContent = 'Copy';
    copyButton.addEventListener('click', function () { copy(f.value, copyButton); });
    actions.appendChild(copyButton);
    row.appendChild(label);
    row.appendChild(value);
    row.appendChild(actions);
    list.appendChild(row);
  });

  // The message carries this page's link (fragment and all), so whoever gets
  // it lands here with the same buttons.
  var message = 'IPTV playlist “' + name + '” — open this to see the details and add it to IPTV Max:\n' + location.href;
  $('whatsapp').href = 'https://wa.me/?text=' + encodeURIComponent(message);

  // The app's own scheme with the same fragment — for when the browser kept
  // the link rather than handing it to the app (PlaylistShareLink.parse).
  $('open').href = 'iptvmax://p/' + location.hash;

  if (navigator.share) {
    show('share', true);
    $('share').addEventListener('click', function () {
      navigator.share({ title: name, text: 'IPTV playlist “' + name + '”', url: location.href })
        .catch(function () { /* dismissed */ });
    });
  }

  $('copyAll').addEventListener('click', function () {
    var lines = [name].concat(fields.map(function (f) { return f.label + ': ' + f.value; }));
    copy(lines.join('\n'), $('copyAll'));
  });
})();
