const output = document.querySelector('#output');
const form = document.querySelector('#command-form');
const input = document.querySelector('#command');
const history = []; let historyIndex = 0;

const content = {
  about: `<h3>about</h3><p>I’m Echo, an independent designer and developer interested in systems that feel calm, fast, and legible. I work across product design, front-end engineering, and the tiny details that make software pleasant to use.</p><dl class="matrix"><dt>location</dt><dd>working on the internet</dd><dt>currently</dt><dd>making thoughtful digital tools</dd><dt>approach</dt><dd>design in public, iterate with intent</dd></dl>`,
  skills: `<h3>skills</h3><ul><li>Interface systems — HTML, CSS, JavaScript, React</li><li>Product direction — research, prototyping, visual language</li><li>Creative tooling — design systems, motion, generative experiments</li><li>Shipping — accessible, responsive, maintainable web experiences</li></ul>`,
  work: `<h3>selected work</h3><dl class="matrix"><dt>01 / Terminal Blog</dt><dd>A writing space with a command-line soul.</dd><dt>02 / Field Notes</dt><dd>A lightweight archive for collected ideas and unfinished questions.</dd><dt>03 / Small Systems</dt><dd>Experiments in making complex information feel easy to navigate.</dd></dl>`,
  notes: `<h3>notes</h3><p>“The best interface is often the one that gets out of the way just after it teaches you how to use it.”</p><p>More writing is being indexed. Check back soon.</p>`,
  contact: `<h3>contact</h3><p>For thoughtful collaborations, send a note to <a href="mailto:hello@example.com">hello@example.com</a>.</p><p>Elsewhere: <a href="#" onclick="return false">github</a> · <a href="#" onclick="return false">linkedin</a> · <a href="#" onclick="return false">are.na</a></p>`,
  help: `<h3>help</h3><p>Commands: about (a), skills (s), work (w), notes (n), contact (c), theme, date, clear, help.</p><p>Tip: use ↑ and ↓ to revisit commands, or press Tab to autocomplete.</p>`
};

function escapeHtml(value) { const d=document.createElement('div'); d.textContent=value; return d.innerHTML; }
function append(command, html, cls='') { const entry=document.createElement('section'); entry.className=`entry ${cls}`; entry.innerHTML=`<p class="issued"><span class="accent">echo@studio</span>:~$ ${escapeHtml(command)}</p>${html}`; output.append(entry); entry.scrollIntoView({block:'end', behavior:'smooth'}); }
function run(raw) { const command=raw.trim().toLowerCase(); if(!command) return; if(command==='clear'){ output.innerHTML=''; return; } if(command==='theme'){ document.body.classList.toggle('warm'); append(command, `<p>palette switched to ${document.body.classList.contains('warm')?'ember':'midnight'}.</p>`); return; } if(command==='date'){ append(command, `<p>${new Date().toString()}</p>`); return; } const key={a:'about',s:'skills',w:'work',n:'notes',c:'contact'}[command] || command; if(content[key]) append(command,content[key]); else append(command,`<p>command not found: ${escapeHtml(command)}. Type <span class="accent">help</span> to see available commands.</p>`,'error'); }
form.addEventListener('submit', e=>{e.preventDefault(); const value=input.value; if(value.trim()){history.push(value); historyIndex=history.length; run(value);} input.value='';});
input.addEventListener('keydown',e=>{ if(e.key==='ArrowUp'){e.preventDefault(); historyIndex=Math.max(0,historyIndex-1); input.value=history[historyIndex]||'';} if(e.key==='ArrowDown'){e.preventDefault(); historyIndex=Math.min(history.length,historyIndex+1); input.value=history[historyIndex]||'';} if(e.key==='Tab'){e.preventDefault(); const q=input.value.toLowerCase(); const hit=Object.keys(content).concat(['theme','date','clear']).find(x=>x.startsWith(q)); if(hit) input.value=hit;} });
document.querySelectorAll('[data-command]').forEach(button=>button.addEventListener('click',()=>{run(button.dataset.command); input.focus();}));
document.addEventListener('click',()=>input.focus());
