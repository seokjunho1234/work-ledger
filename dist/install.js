(() => {
  const button = document.getElementById('installApp');
  const help = document.getElementById('installHelp');
  const status = document.getElementById('offlineStatus');
  let promptEvent;
  button.hidden = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
  });
  button.onclick = async () => {
    if (!promptEvent) return help.showModal();
    const event = promptEvent;
    promptEvent = null;
    try { await event.prompt(); } catch { help.showModal(); }
  };
  window.addEventListener('appinstalled', () => {
    button.hidden = true;
    help.close();
  });
  function showState() {
    status.textContent = navigator.onLine ? '✓ 오프라인 사용 준비 완료' : '인터넷 연결 없이 이 기기에 저장할 수 있어요.';
  }
  const unavailable = () => { status.textContent = '오프라인 준비가 안 됐어요. 인터넷 연결 후 다시 열어 주세요.'; };
  if (!('serviceWorker' in navigator)) return unavailable();
  navigator.serviceWorker.register('/sw.js').then(reg => {
    if (reg.installing) reg.installing.addEventListener('statechange', e => {
      if (e.target.state === 'redundant' && !reg.active) unavailable();
    });
    return navigator.serviceWorker.ready;
  }).then(() => {
    showState();
    window.addEventListener('online', showState);
    window.addEventListener('offline', showState);
  }).catch(unavailable);
})();
