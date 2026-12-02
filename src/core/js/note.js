/* pv-note: hide the fullscreen hint while framed fullscreen is active. */
(function () {
  var body = document.body;
  if (!body || !('MutationObserver' in window)) return;
  var syncNote = function () {
    try { body.classList.toggle('pv-has-fs', !!document.getElementById('__pvFsWrap')); } catch (e) {}
  };
  syncNote();
  try { new MutationObserver(syncNote).observe(body, { childList:true }); } catch (e) {}
})();
