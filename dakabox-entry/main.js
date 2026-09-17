const { task, name, description } = window.entryConfig;
const nameElement = document.querySelector('#name');
const descriptionElement = document.querySelector('#description');
const taskElement = document.querySelector('#task');
const markerElement = document.querySelector('#task-marker');
const installButton = document.querySelector('#install');
const runTaskButton = document.querySelector('#run-task');
const stateElement = document.querySelector('#state');

document.title = name;
nameElement.textContent = name;
descriptionElement.textContent = description;
taskElement.textContent = task;
const taskIntent = `intent://run/${encodeURIComponent(task)}#Intent;scheme=dakabox;package=com.lipengzhou.dakabox;S.task=${encodeURIComponent(task)};end`;
runTaskButton.addEventListener('click', () => {
  location.href = taskIntent;
});

let installPrompt = null;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
  stateElement.textContent = '此入口可以安装为独立应用';
});

installButton.addEventListener('click', async () => {
  if (!installPrompt) return;
  const prompt = installPrompt;
  installPrompt = null;
  await prompt.prompt();
  const choice = await prompt.userChoice;
  stateElement.textContent = choice.outcome === 'accepted' ? '正在安装…' : '已取消安装';
  if (choice.outcome !== 'accepted') installButton.hidden = false;
});

window.addEventListener('appinstalled', () => {
  installButton.hidden = true;
  stateElement.textContent = '入口已安装，可以在桌面或系统自动任务中使用';
});

if (matchMedia('(display-mode: standalone)').matches) {
  markerElement.textContent = `DAKABOX_TASK:${task}`;
  markerElement.setAttribute('aria-label', `DAKABOX_TASK:${task}`);

  // A resumed WebAPK may reuse its existing page and emit no initial accessibility event.
  // Brief visible updates make every launch observable without continuously polling.
  let heartbeatTimer = null;
  const startHeartbeat = () => {
    if (document.visibilityState !== 'visible') return;
    if (heartbeatTimer) clearInterval(heartbeatTimer);
    let heartbeat = 0;
    stateElement.textContent = '已从 WebAPK 启动，正在等待 DakaBox 执行任务…';
    heartbeatTimer = setInterval(() => {
      heartbeat += 1;
      stateElement.textContent = `已从 WebAPK 启动，正在等待 DakaBox 执行任务… ${heartbeat}`;
      if (heartbeat >= 20) {
        clearInterval(heartbeatTimer);
        heartbeatTimer = null;
      }
    }, 500);
  };

  window.addEventListener('pageshow', startHeartbeat);
  window.addEventListener('focus', startHeartbeat);
  document.addEventListener('visibilitychange', startHeartbeat);
  startHeartbeat();
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./service-worker.js').catch(error => {
    stateElement.textContent = `Service Worker 注册失败：${error.message}`;
  });
}
