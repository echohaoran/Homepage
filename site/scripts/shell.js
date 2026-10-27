const home = document.querySelector('.home');
const shell = document.querySelector('#shell-screen');
const transition = document.querySelector('#shell-transition');
const form = document.querySelector('#shell-form');
const input = document.querySelector('#shell-input');
const output = document.querySelector('#shell-output');
const scroll = document.querySelector('#shell-scroll');
const homeButton = document.querySelector('#shell-home');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const destinations = {
  blog: { label: '技术博客', description: 'AI、Linux、自托管与技术实践。', url: 'https://blog.echohaoran.top' },
  news: { label: 'AI 资讯', description: 'AI 行业动态、精选资讯与日报。', url: 'https://news.echohaoran.top' },
  github: { label: 'GitHub', description: '代码、工具与开源探索。', url: 'https://github.com/echohaoran' },
  projects: { label: '开源项目', description: '查看公开项目与实验。', url: 'https://github.com/echohaoran?tab=repositories' },
};
const aliases = { '博客': 'blog', '资讯': 'news', '项目': 'projects', '关于': 'about', '关于我': 'about', 'me': 'about' };
const history = [];
let historyIndex = 0;
let entering = false;
let completion = null;

function openShell() {
  transition.hidden = true;
  home.hidden = true;
  shell.hidden = false;
  output.replaceChildren();
  input.value = '';
  history.length = 0;
  historyIndex = 0;
  completion = null;
  scroll.scrollTop = 0;
  window.dispatchEvent(new CustomEvent('echo:shell-state', { detail: { active: true } }));
  document.title = 'EchoSpace — shell';
  window.scrollTo(0, 0);
  input.focus();
  entering = false;
}
window.addEventListener('echo:signal-complete', () => {
  if (entering || !shell.hidden) return;
  entering = true;
  if (motion.matches) { openShell(); return; }
  transition.hidden = false;
  window.setTimeout(openShell, 2000);
});
function returnHome() {
  shell.hidden = true;
  home.hidden = false;
  document.title = 'EchoSpace — EchoHaoRan 的数字空间';
  window.dispatchEvent(new CustomEvent('echo:reset-signal'));
  window.dispatchEvent(new CustomEvent('echo:shell-state', { detail: { active: false } }));
  window.scrollTo(0, 0);
  document.querySelector('#collect-button').focus();
}
homeButton.addEventListener('click', returnHome);

function appendLine(text, className = '') {
  const line = document.createElement('div');
  line.className = `shell-line ${className}`.trim();
  line.textContent = text;
  output.append(line);
  return line;
}
function appendCommand(value) {
  const line = document.createElement('div');
  line.className = 'shell-issued';
  const prompt = document.createElement('span');
  prompt.textContent = 'visitor@echo:~$';
  line.append(prompt, document.createTextNode(` ${value}`));
  output.append(line);
}
function listDestinations() {
  const list = document.createElement('div');
  list.className = 'shell-directory-list';
  for (const [name, destination] of Object.entries(destinations)) {
    const row = document.createElement('div');
    row.className = 'shell-directory-row';
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = `${name}/`;
    button.setAttribute('aria-label', `前往${destination.label}`);
    button.addEventListener('click', () => execute(`cd ${name}`));
    const description = document.createElement('span');
    description.textContent = destination.label + ' — ' + destination.description;
    row.append(button, description);
    list.append(row);
  }
  output.append(list);
}
function execute(raw) {
  const value = raw.trim();
  if (!value) return;
  history.push(value);
  historyIndex = history.length;
  completion = null;
  input.value = '';
  appendCommand(value);
  const [command, ...args] = value.split(/\s+/);
  const action = command.toLowerCase();
  const rawTarget = (args[0] || '').replace(/\/$/, '').toLowerCase();
  const target = aliases[rawTarget] || rawTarget;
  if (action === 'clear' && args.length === 0) {
    output.replaceChildren();
  } else if (action === 'ls' && args.length === 0) {
    listDestinations();
    appendLine('提示：输入 cd <名称> 前往，cat <名称> 查看介绍。', 'shell-muted');
  } else if (action === 'cat' && args.length <= 1) {
    if (!target || target === 'about' || target === 'about.txt') {
      appendLine('我是 EchoHaoRan，关注 AI、技术与创造，喜欢探索新工具并分享技术实践与开源项目。');
      appendLine('AI喵实验室是我在各平台的媒体账号，分享 AI 资讯、技术实践和工具探索。');
      appendLine('这个空间连接我的博客、AI 资讯站与开源项目。');
    } else if (Object.hasOwn(destinations, target)) {
      appendLine(`${destinations[target].label} — ${destinations[target].description}`);
      appendLine(destinations[target].url, 'shell-muted');
    } else appendLine(`cat: ${args[0]}: 未找到介绍。输入 ls 查看入口。`, 'shell-error');
  } else if (action === 'cd' && args.length === 1) {
    if (target === '~') { returnHome(); return; }
    if (Object.hasOwn(destinations, target)) {
      appendLine(`正在前往 ${destinations[target].label}…`, 'shell-muted');
      window.location.assign(destinations[target].url);
      return;
    }
    appendLine(`cd: ${args[0]}: 未找到入口。输入 ls 查看可用入口。`, 'shell-error');
  } else if (action === 'help' && args.length === 0) {
    appendLine('ls              列出可访问的页面');
    appendLine('cat [名称]      查看个人或站点介绍');
    appendLine('cd <名称>       前往对应站点');
    appendLine('cd ~            返回立体盒子主页');
    appendLine('clear           清除命令输出');
    appendLine('↑ / ↓           查看命令历史');
    appendLine('Tab / Shift+Tab 补全并切换匹配项');
  } else if (action === 'pwd' && args.length === 0) {
    appendLine('~/echospace');
  } else if (action === 'cd' && args.length !== 1) {
    appendLine('用法：cd <名称>，或输入 cd ~ 返回主页。', 'shell-error');
  } else {
    appendLine(`${command}: 未知命令。输入 help 查看帮助。`, 'shell-error');
  }
  scroll.scrollTop = scroll.scrollHeight;
  input.focus();
}
form.addEventListener('submit', (event) => { event.preventDefault(); execute(input.value); });
input.addEventListener('input', () => { completion = null; });
input.addEventListener('keydown', (event) => {
  if (event.key === 'Tab' && !event.isComposing && input.selectionStart === input.value.length && input.selectionEnd === input.value.length) {
    if (!completion || completion.lastValue !== input.value) {
      const value = input.value;
      const argument = value.match(/^(\s*)(cd|cat)(\s+)(\S*)$/i);
      const command = value.match(/^(\s*)(\S+)$/);
      let prefix = '';
      let partial = '';
      let candidates = [];
      if (argument) {
        prefix = argument[1] + argument[2] + argument[3];
        partial = argument[4].toLowerCase();
        candidates = [...Object.keys(destinations), ...(argument[2].toLowerCase() === 'cd' ? ['~', '博客', '资讯', '项目'] : ['about', 'about.txt', '关于我', '博客', '资讯', '项目'])];
      } else if (command) {
        prefix = command[1];
        partial = command[2].toLowerCase();
        candidates = ['ls', 'cat', 'cd', 'help', 'clear', 'pwd'];
      }
      const matches = candidates.filter((candidate) => candidate.toLowerCase().startsWith(partial));
      if (!matches.length) { completion = null; return; }
      const values = matches.map((candidate) => prefix + candidate + (command && (candidate === 'cat' || candidate === 'cd') ? ' ' : ''));
      if (values.length === 1 && values[0] === value) { completion = null; return; }
      completion = { values, index: event.shiftKey ? 0 : -1, lastValue: value };
    }
    event.preventDefault();
    const direction = event.shiftKey ? -1 : 1;
    completion.index = (completion.index + direction + completion.values.length) % completion.values.length;
    input.value = completion.values[completion.index];
    completion.lastValue = input.value;
    input.setSelectionRange(input.value.length, input.value.length);
  } else if (event.key === 'ArrowUp' && history.length) {
    event.preventDefault();
    completion = null;
    historyIndex = Math.max(0, historyIndex - 1);
    input.value = history[historyIndex];
  } else if (event.key === 'ArrowDown' && history.length) {
    event.preventDefault();
    completion = null;
    historyIndex = Math.min(history.length, historyIndex + 1);
    input.value = history[historyIndex] || '';
  }
});
document.querySelectorAll('[data-shell-command]').forEach((button) => button.addEventListener('click', () => execute(button.dataset.shellCommand)));
