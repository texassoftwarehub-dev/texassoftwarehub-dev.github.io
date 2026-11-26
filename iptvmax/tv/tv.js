// IPTV Max — a TV's Add Playlist QR code, opened on a phone without the app.
//
//   /iptvmax/tv/#a=<ipv4>:<port>&c=<CODE>
//
// Made by the Android TV app (TvSetupLink.kt in IPTVMaxAndroid). With the app
// on the phone this link opens it (App Link / Universal Link) and the page never
// loads. Without it, this forwards to the TV's own page on the home network,
// where a link or login can be pasted. The fragment never leaves this browser.
(function () {
  'use strict';

  var PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.iptvmax.android.tv';
  var CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

  function $(id) { return document.getElementById(id); }

  // The same rule as the apps: a private IPv4 address only, so a crafted link
  // can't send anyone to a page on the internet that looks like the TV's.
  function privateIpv4(host) {
    var parts = host.split('.');
    if (parts.length !== 4) return false;
    var b = [];
    for (var i = 0; i < 4; i++) {
      if (!/^\d{1,3}$/.test(parts[i])) return false;
      var n = parseInt(parts[i], 10);
      if (n > 255) return false;
      b.push(n);
    }
    return b[0] === 10 || (b[0] === 172 && b[1] >= 16 && b[1] <= 31) || (b[0] === 192 && b[1] === 168);
  }

  var params = new URLSearchParams(location.hash.replace(/^#/, ''));
  var a = params.get('a') || '';
  var code = (params.get('c') || '').toUpperCase();
  var host = a.slice(0, a.lastIndexOf(':'));
  var port = parseInt(a.slice(a.lastIndexOf(':') + 1), 10);
  var codeOk = code.length === 4 && code.split('').every(function (ch) { return CODE_CHARS.indexOf(ch) >= 0; });

  if (PLAY_STORE_URL) { $('playstore').href = PLAY_STORE_URL; $('playstore').hidden = false; }

  if (!privateIpv4(host) || !(port >= 1 && port <= 65535) || !codeOk) {
    document.title = 'Code not found · IPTV Max';
    $('title').textContent = 'This code is incomplete';
    $('subtitle').textContent = 'Scan the code on your TV again, from its Add Playlist page.';
    $('spinner').hidden = true;
    $('fallback').hidden = true;
    return;
  }

  var address = host + ':' + port;
  var form = 'http://' + address + '/pair/' + code;
  $('form').href = form;
  $('open').href = 'iptvmax://tv?a=' + address + '&c=' + code;
  $('address').textContent = address + '/pair';
  $('code').textContent = code;

  function offerByHand() {
    $('spinner').hidden = true;
    $('title').textContent = "Your TV's page didn't open";
    $('subtitle').textContent = 'Check this phone is on the same Wi-Fi as the TV.';
    $('fallback').classList.add('shown');
  }

  // Still here after a moment: the browser wouldn't go (it refused a plain-http
  // address, or is still asking about it), so the way there is offered by hand.
  setTimeout(offerByHand, 2500);
  // Back from the browser's "can't be reached" page, on another network: the
  // same. An assignment, not location.replace, so that Back comes here.
  window.addEventListener('pageshow', function (event) { if (event.persisted) offerByHand(); });

  location.href = form;
})();
