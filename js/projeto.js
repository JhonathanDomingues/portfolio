(function () {
  const { owner, branch: defaultBranch, projetos } = window.PORTFOLIO;
  const API = 'https://api.github.com';
  const CACHE_MS = 60 * 60 * 1000; // 1 hora

  const LANG_COLORS = {
    Python: '#3572A5', Go: '#00ADD8', 'C#': '#178600', TypeScript: '#3178c6',
    JavaScript: '#f1e05a', Shell: '#89e051', HTML: '#e34c26', CSS: '#563d7c',
    Dockerfile: '#384d54', PowerShell: '#4a7bd0', Makefile: '#427819', 'Jupyter Notebook': '#DA5B0B'
  };

  const hero = document.getElementById('p-hero');
  const content = document.getElementById('p-content');
  const nav = document.getElementById('p-nav');
  document.getElementById('ano').textContent = new Date().getFullYear();

  const params = new URLSearchParams(location.search);
  const repoName = params.get('repo');
  const index = projetos.findIndex(p => p.repo === repoName);
  const projeto = projetos[index];

  // ---------- helpers ----------
  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null) continue;
      if (k === 'class') node.className = v;
      else node.setAttribute(k, v);
    }
    for (const c of children) if (c != null) node.append(c);
    return node;
  }

  async function gh(path, accept) {
    const res = await fetch(API + path, { headers: { Accept: accept || 'application/vnd.github+json' } });
    if (!res.ok) {
      const err = new Error('HTTP ' + res.status);
      err.status = res.status;
      err.rateLimited = res.status === 403 || res.status === 429;
      throw err;
    }
    return accept && accept.includes('html') ? res.text() : res.json();
  }

  async function carregar(repo) {
    const key = 'gh:' + repo;
    try {
      const cached = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (cached && Date.now() - cached.t < CACHE_MS) return cached.data;
    } catch (_) { /* cache corrompido: ignora */ }

    const base = `/repos/${owner}/${repo}`;
    const [info, langs, readme] = await Promise.all([
      gh(base),
      gh(base + '/languages').catch(() => ({})),
      gh(base + '/readme', 'application/vnd.github.html+json').catch(e => {
        if (e.status === 404) return '';
        throw e;
      })
    ]);
    const data = { info, langs, readme };
    try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), data })); } catch (_) {}
    return data;
  }

  const isAbsolute = url => /^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(url);
  const cleanPath = url => url.replace(/^\.?\//, '');
  const isBadge = src => /shields\.io|badge|badgen\.net|github\.com\/.+\/workflows\//i.test(src);

  // ---------- README ----------
  function prepararReadme(html, repo, branch, capaPreferida) {
    const raw = path => `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${cleanPath(path)}`;
    const blob = path => `https://github.com/${owner}/${repo}/blob/${branch}/${cleanPath(path)}`;

    const doc = new DOMParser().parseFromString(html, 'text/html');
    const root = doc.querySelector('article') || doc.body;

    // segurança: o HTML já vem sanitizado pelo GitHub, mas removemos qualquer coisa ativa
    root.querySelectorAll('script, style, iframe, object, embed, form, link, meta').forEach(n => n.remove());
    root.querySelectorAll('*').forEach(n => {
      for (const attr of [...n.attributes]) {
        if (/^on/i.test(attr.name)) n.removeAttribute(attr.name);
        if (['href', 'src'].includes(attr.name) && /^\s*javascript:/i.test(attr.value)) n.removeAttribute(attr.name);
      }
    });

    // diagramas mermaid → <div class="mermaid">
    root.querySelectorAll('section[data-type="mermaid"]').forEach(sec => {
      const pre = sec.querySelector('pre[lang="mermaid"]');
      const div = doc.createElement('div');
      div.className = 'mermaid';
      div.textContent = pre ? pre.textContent : '';
      sec.replaceWith(div);
    });

    // títulos: o GitHub põe o id no <a class="anchor" id="user-content-x">
    root.querySelectorAll('a.anchor').forEach(a => {
      const h = a.parentElement && a.parentElement.querySelector('h1,h2,h3,h4,h5,h6');
      if (h && a.id) h.id = a.id.replace(/^user-content-/, '');
      a.remove();
    });
    root.querySelectorAll('[id^="user-content-"]').forEach(n => { n.id = n.id.replace(/^user-content-/, ''); });

    // imagens relativas → raw.githubusercontent.com
    root.querySelectorAll('img').forEach(img => {
      const src = img.getAttribute('src') || '';
      if (src && !isAbsolute(src)) img.setAttribute('src', raw(src));
      img.removeAttribute('data-canonical-src');
      img.setAttribute('loading', 'lazy');
    });
    root.querySelectorAll('source[srcset]').forEach(s => {
      const v = s.getAttribute('srcset');
      if (v && !isAbsolute(v)) s.setAttribute('srcset', raw(v));
    });

    // links relativos → arquivo no GitHub (imagens → raw)
    root.querySelectorAll('a[href]').forEach(a => {
      const href = a.getAttribute('href');
      if (!isAbsolute(href)) {
        const isImg = /\.(png|jpe?g|gif|webp|svg)$/i.test(href);
        a.setAttribute('href', isImg ? raw(href) : blob(href));
      }
      if (!a.getAttribute('href').startsWith('#')) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener');
      }
    });

    // tabelas com rolagem
    root.querySelectorAll('table').forEach(t => {
      const wrap = doc.createElement('div');
      wrap.className = 'table-wrap';
      t.replaceWith(wrap);
      wrap.append(t);
    });

    // título = primeiro <h1>, retirado do corpo
    let titulo = null;
    const h1 = root.querySelector('h1');
    if (h1) {
      titulo = h1.textContent.trim();
      const wrapper = h1.closest('.markdown-heading') || h1;
      wrapper.remove();
    }

    // capa = a imagem definida em projects.js (campo "capa"); sem ela, a primeira imagem do README.
    // A imagem escolhida sai do corpo do README para não aparecer duas vezes.
    let capa = null;
    const imagens = [...root.querySelectorAll('img')].filter(i => !isBadge(i.getAttribute('src') || ''));
    const alvoCapa = capaPreferida
      ? raw(capaPreferida)
      : null;
    const escolhida = alvoCapa
      ? imagens.find(i => i.getAttribute('src') === alvoCapa)
      : imagens[0];
    if (alvoCapa && !escolhida) capa = { src: alvoCapa, alt: '' };
    if (escolhida) {
      capa = { src: escolhida.getAttribute('src'), alt: escolhida.getAttribute('alt') || '' };
      // dentro de tabela a imagem fica (tirar deixaria uma célula vazia)
      if (!escolhida.closest('table')) (escolhida.closest('a') || escolhida).remove();
    }
    // remove parágrafos que ficaram vazios
    root.querySelectorAll('p').forEach(p => { if (!p.textContent.trim() && !p.querySelector('img,picture,video')) p.remove(); });

    return { titulo, capa, nodes: [...root.childNodes] };
  }

  async function renderMermaid(container) {
    const blocos = container.querySelectorAll('.mermaid');
    if (!blocos.length) return;
    try {
      const { default: mermaid } = await import('https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs');
      mermaid.initialize({ startOnLoad: false, theme: 'dark', securityLevel: 'strict', fontFamily: 'Geist, sans-serif' });
      await mermaid.run({ nodes: blocos });
    } catch (_) {
      blocos.forEach(b => { b.style.textAlign = 'left'; b.style.whiteSpace = 'pre'; b.style.fontFamily = 'var(--mono)'; });
    }
  }

  // ---------- render ----------
  function renderHero(info, langs, titulo) {
    const total = Object.values(langs).reduce((a, b) => a + b, 0);
    const linguagens = Object.entries(langs).map(([nome, bytes]) => ({
      nome, pct: total ? (bytes / total) * 100 : 0, cor: LANG_COLORS[nome] || '#8b8b93'
    })).filter(l => l.pct >= 0.5);

    const descricao = info.description || projeto.resumo;
    document.title = `${titulo || info.name} — Jhonathan Domingues`;
    document.querySelector('meta[name="description"]').setAttribute('content', descricao);

    const acoes = el('div', { class: 'p-actions' },
      el('a', { class: 'btn btn-primary', href: info.html_url, target: '_blank', rel: 'noopener' }, 'Ver código no GitHub ↗'),
      info.homepage ? el('a', { class: 'btn', href: info.homepage, target: '_blank', rel: 'noopener' }, 'Demo ↗') : null
    );

    const titleTile = el('div', { class: 'tile p-title' },
      el('p', { class: 'eyebrow' }, el('span', { class: 'ps' }, '$'), ` cd ~/projetos/${info.name}`),
      el('h1', {}, titulo || info.name),
      el('p', { class: 'desc' }, descricao),
      acoes
    );

    const bar = el('div', { class: 'langbar', role: 'img', 'aria-label': 'Linguagens: ' + linguagens.map(l => `${l.nome} ${l.pct.toFixed(1)}%`).join(', ') });
    linguagens.forEach(l => { const s = el('span'); s.style.width = l.pct + '%'; s.style.background = l.cor; bar.append(s); });
    const legenda = el('ul', { class: 'langs' });
    linguagens.forEach(l => {
      const i = el('i'); i.style.background = l.cor;
      legenda.append(el('li', {}, i, `${l.nome} ${l.pct.toFixed(1)}%`));
    });

    const linhas = [
      ['linguagem', info.language || '—'],
      ['estrelas', String(info.stargazers_count)],
      info.license && info.license.spdx_id && info.license.spdx_id !== 'NOASSERTION' ? ['licença', info.license.spdx_id] : null
    ].filter(Boolean);
    const dl = el('dl');
    linhas.forEach(([k, v]) => dl.append(el('div', { class: 'meta-row' }, el('dt', {}, k), el('dd', {}, v))));

    const metaTile = el('aside', { class: 'tile p-meta', 'aria-label': 'Informações do repositório' },
      el('span', { class: 'tile-label' }, 'repositório'),
      linguagens.length ? bar : null,
      linguagens.length ? legenda : null,
      dl
    );
    if (info.topics && info.topics.length) {
      const chips = el('ul', { class: 'chips' });
      info.topics.forEach(t => chips.append(el('li', {}, t)));
      metaTile.append(chips);
    }

    hero.replaceChildren(titleTile, metaTile);
    hero.removeAttribute('aria-busy');
  }

  function renderCorpo(readme, capa) {
    const frag = document.createDocumentFragment();

    if (capa) {
      frag.append(el('figure', { class: 'p-cover' }, el('img', { src: capa.src, alt: capa.alt })));
    }

    const corpo = el('article', { class: 'tile readme' });
    readme.nodes.forEach(n => corpo.append(document.importNode(n, true)));

    const headings = [...corpo.querySelectorAll('h2[id], h3[id]')];
    const body = el('div', { class: 'p-body' });
    if (headings.length >= 3) {
      const toc = el('nav', { class: 'tile toc', 'aria-label': 'Nesta página' }, el('p', { class: 'eyebrow' }, 'nesta página'));
      headings.forEach(h => toc.append(el('a', { href: '#' + h.id, class: h.tagName === 'H3' ? 'sub' : null }, h.textContent.trim())));
      body.append(toc);
    } else {
      body.style.gridTemplateColumns = '1fr';
    }
    body.append(corpo);
    frag.append(body);

    content.replaceChildren(frag);
    renderMermaid(corpo);
  }

  function renderSemReadme() {
    content.replaceChildren(el('div', { class: 'tile notice' },
      el('p', {}, 'Este repositório ainda não tem README.')));
  }

  function renderErro(err) {
    hero.removeAttribute('aria-busy');
    const msg = err && err.rateLimited
      ? 'O GitHub limitou as consultas por enquanto (limite de 60 por hora sem login). Tente de novo em alguns minutos.'
      : 'Não foi possível carregar os dados do GitHub agora.';
    hero.replaceChildren(el('div', { class: 'tile notice', style: 'grid-column: 1 / -1;' },
      el('h2', {}, projeto ? projeto.repo : 'Projeto'),
      el('p', {}, projeto ? projeto.resumo : ''),
      el('p', {}, msg),
      el('p', {}, el('a', { class: 'btn btn-primary', href: `https://github.com/${owner}/${projeto ? projeto.repo : ''}`, target: '_blank', rel: 'noopener' }, 'Abrir no GitHub ↗'))
    ));
  }

  function renderNaoEncontrado() {
    hero.removeAttribute('aria-busy');
    hero.replaceChildren(el('div', { class: 'tile notice', style: 'grid-column: 1 / -1;' },
      el('h2', {}, 'Projeto não encontrado'),
      el('p', {}, el('span', { class: 'mono' }, `bash: cd: ${repoName || ''}: No such file or directory`)),
      el('p', {}, el('a', { class: 'btn', href: 'index.html#projetos' }, '← voltar aos projetos'))
    ));
  }

  function renderNav() {
    const ant = projetos[(index - 1 + projetos.length) % projetos.length];
    const prox = projetos[(index + 1) % projetos.length];
    nav.replaceChildren(
      el('a', { class: 'tile', href: `projeto.html?repo=${encodeURIComponent(ant.repo)}` },
        el('span', { class: 'tile-label' }, '← anterior'), el('strong', {}, ant.repo)),
      el('a', { class: 'tile next', href: `projeto.html?repo=${encodeURIComponent(prox.repo)}` },
        el('span', { class: 'tile-label' }, 'próximo →'), el('strong', {}, prox.repo))
    );
  }

  // ---------- lightbox ----------
  const box = document.getElementById('lightbox');
  const boxImg = box.querySelector('img');
  box.querySelector('button').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  content.addEventListener('click', e => {
    const img = e.target.closest('img');
    if (!img || isBadge(img.src)) return;
    const link = img.closest('a');
    if (link && !/\.(png|jpe?g|gif|webp|svg)(\?.*)?$/i.test(link.href)) return; // imagem que leva a outro lugar
    e.preventDefault();
    boxImg.src = img.src;
    boxImg.alt = img.alt;
    box.showModal();
  });

  // header com borda ao rolar
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });

  // ---------- início ----------
  if (!projeto) { renderNaoEncontrado(); return; }
  renderNav();

  carregar(projeto.repo)
    .then(({ info, langs, readme }) => {
      const branch = info.default_branch || defaultBranch;
      const r = readme ? prepararReadme(readme, projeto.repo, branch, projeto.capa) : null;
      renderHero(info, langs, r && r.titulo);
      if (r) renderCorpo(r, r.capa); else renderSemReadme();
      if (location.hash) {
        const alvo = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (alvo) alvo.scrollIntoView();
      }
    })
    .catch(renderErro);
})();
