/* Local controls and save persistence. No third-party services are used. */
(function () {
  'use strict';
  document.getElementById('localInfo').addEventListener('click', function () {
    if (window.Game && Game.ready) Game.ShowMenu('log');
  });
  var aboutGame = document.getElementById('aboutGame');
  aboutGame.addEventListener('click', function () {
    if (window.parent !== window) {
      window.parent.postMessage({type: 'cc:show-about'}, location.origin);
    } else if (window.Game && Game.ready) {
      Game.ShowMenu('log');
    }
  });
  window.addEventListener('message', function (event) {
    if (event.origin !== location.origin || event.source !== window.parent) return;
    if (event.data && event.data.type === 'cc:about-closed') aboutGame.focus();
  });
  var fullscreen = document.getElementById('fullscreen');
  fullscreen.hidden = !document.fullscreenEnabled;
  fullscreen.addEventListener('click', function () {
    var action = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
    if (action && action.catch) action.catch(function () {});
  });
  document.addEventListener('fullscreenchange', function () {
    fullscreen.textContent = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen';
    fullscreen.setAttribute('aria-label', fullscreen.textContent);
  });
  function save() {
    if (window.Game && Game.ready && Game.WriteSave) Game.WriteSave();
  }
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') save();
  });
  // Imported save data cannot turn anchors into external navigation. Local
  // buttons, fragment links and file-export blob URLs keep their normal behavior.
  function removeExternalLinks(node) {
    if (node.nodeType !== 1) return;
    var anchors = node.matches('a[href]') ? [node] : [];
    anchors = anchors.concat(Array.from(node.querySelectorAll('a[href]')));
    anchors.forEach(function (anchor) {
      try {
        var url = new URL(anchor.getAttribute('href'), document.baseURI);
        if (url.origin !== location.origin && url.protocol !== 'blob:') {
          anchor.removeAttribute('href');
          anchor.removeAttribute('target');
        }
      } catch (_) { anchor.removeAttribute('href'); }
    });
  }
  removeExternalLinks(document.body);
  new MutationObserver(function (records) {
    records.forEach(function (record) {
      if (record.type === 'attributes') removeExternalLinks(record.target);
      else record.addedNodes.forEach(removeExternalLinks);
    });
  }).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['href']});
}());
