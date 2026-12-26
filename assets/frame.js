/* The short game description opens only when the player chooses About. */
(function () {
  'use strict';
  var frame = document.querySelector('iframe');
  var about = document.getElementById('game-about');
  document.getElementById('about-close').addEventListener('click', function () {
    about.close();
  });
  window.addEventListener('message', function (event) {
    if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
    if (event.data && event.data.type === 'cc:show-about' && !about.open) about.showModal();
  });
  about.addEventListener('close', function () {
    frame.contentWindow.postMessage({type: 'cc:about-closed'}, location.origin);
  });
}());
