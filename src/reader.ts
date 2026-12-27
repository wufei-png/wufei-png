const contents = document.querySelector<HTMLDetailsElement>('#contents');
const headings = [...document.querySelectorAll<HTMLElement>('article h2[id]')];
const article = document.querySelector('article')!;

function copyButton(label: string, text: () => string) {
  const button = document.createElement('button');
  button.textContent = label;
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(text());
      button.textContent = '已复制';
    } catch {
      window.prompt('请手动复制', text());
    }
    setTimeout(() => button.textContent = label, 1500);
  };
  return button;
}

for (const block of article.querySelectorAll('pre:has(code)')) {
  const button = copyButton('复制代码', () => block.innerText);
  button.className = 'copy-code';
  block.before(button);
}

for (const heading of headings) {
  const button = copyButton('#', () => location.origin + location.pathname + '#' + encodeURIComponent(heading.id));
  button.setAttribute('aria-label', '复制章节链接 · ' + heading.textContent);
  heading.append(button);
}

if (contents) {
  const links = [...contents.querySelectorAll('a')];
  const chip = document.querySelector<HTMLButtonElement>('#chapter')!;
  const resume = document.querySelector<HTMLAnchorElement>('#resume')!;
  const key = 'reading:' + location.pathname;
  const wide = matchMedia('(min-width: 1230px)');
  function layout() { contents!.open = wide.matches; }
  layout();
  wide.addEventListener('change', layout);
  try {
    const previous = links.find(link => link.hash === localStorage.getItem(key));
    if (previous && !location.hash) {
      resume.href = previous.hash;
      resume.textContent = '继续阅读 · ' + previous.lastChild?.textContent;
      resume.hidden = false;
    }
  } catch { /* Storage is optional. */ }
  chip.onclick = () => {
    contents.open = true;
    contents.scrollIntoView({block: 'start'});
    contents.querySelector('summary')!.focus({preventScroll:true});
  };
  let last = -2;
  function update() {
    const active = headings.filter(h => h.getBoundingClientRect().top <= 100).length - 1;
    const done = article.getBoundingClientRect().bottom <= innerHeight * .9;
    chip.hidden = active < 0 || done;
    if (done) {
      resume.hidden = true;
      try { localStorage.removeItem(key); } catch {}
    }
    if (last === active) return;
    last = active;
    links.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    if (active < 0 || done) return;
    chip.textContent = '目录　' + (active+1) + ' / ' + headings.length;
    try { localStorage.setItem(key, links[active].hash); } catch {}
  }
  document.addEventListener('scroll', update, {passive: true});
  window.addEventListener('pageshow', update);
  window.addEventListener('resize', update);
  update();
}
