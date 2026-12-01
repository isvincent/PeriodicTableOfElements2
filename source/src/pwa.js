export function configurePwa() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

  const tools = document.getElementById('pwa-tools');
  const install = document.getElementById('pwa-install');
  const status = document.getElementById('pwa-status');
  const dialog = document.getElementById('pwa-dialog');
  const standalone = matchMedia('(display-mode: standalone)');
  const workerUrl = new URL('./sw.js', document.baseURI);
  const isAppControlled = () => navigator.serviceWorker.controller?.scriptURL === workerUrl.href;
  let installPrompt;
  let installed = standalone.matches || navigator.standalone === true;
  let offlineReady = isAppControlled();
  let offlineFailed = false;

  function updateStatus() {
    if (!navigator.onLine)
      status.textContent = offlineReady ? '離線模式' : '需先連線以備妥離線檔案';
    else if (offlineReady) status.textContent = '可離線使用';
    else status.textContent = offlineFailed ? '離線功能未就緒' : '準備離線檔案…';
  }

  function updateInstallVisibility() {
    install.hidden = installed;
  }

  tools.hidden = false;
  updateStatus();
  updateInstallVisibility();

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event;
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = undefined;
    installed = true;
    updateInstallVisibility();
  });
  standalone.addEventListener('change', (event) => {
    if (event.matches) {
      installed = true;
      updateInstallVisibility();
    }
  });

  install.addEventListener('click', async () => {
    if (!installPrompt) {
      dialog.showModal();
      return;
    }

    const prompt = installPrompt;
    installPrompt = undefined;
    install.disabled = true;
    try {
      const { outcome } = await prompt.prompt();
      if (outcome === 'accepted') {
        installed = true;
        updateInstallVisibility();
      }
    } catch {
      dialog.showModal();
    } finally {
      install.disabled = false;
    }
  });

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    offlineReady = isAppControlled();
    updateStatus();
  });
  window.addEventListener('online', updateStatus);
  window.addEventListener('offline', updateStatus);

  navigator.serviceWorker
    .register(workerUrl, { updateViaCache: 'none' })
    .then((registration) => {
      const worker = registration.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'redundant' && !offlineReady) {
          offlineFailed = true;
          updateStatus();
        }
      });
    })
    .catch((error) => {
      offlineFailed = true;
      updateStatus();
      console.warn('Unable to register the offline classroom:', error);
    });
}
