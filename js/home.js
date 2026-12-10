(function () {
  const { owner, branch, projetos } = window.PORTFOLIO;
  const lista = document.getElementById('lista-projetos');
  const raw = (repo, path) => `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${path}`;

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') node.className = v;
      else node.setAttribute(k, v);
    }
    for (const c of children) node.append(c);
    return node;
  }

  // três grupos: destaques (2 colunas, grandes), com imagem (3 colunas), demais (4 colunas)
  const grupos = [
    { cls: 'projects cols-2', itens: projetos.filter(p => p.destaque) },
    { cls: 'projects cols-3', itens: projetos.filter(p => !p.destaque && p.capa) },
    { cls: 'projects', itens: projetos.filter(p => !p.destaque && !p.capa) }
  ].filter(g => g.itens.length);

  for (const g of grupos) {
    const grid = el('div', { class: g.cls + ' projects-group' });
    g.itens.forEach(p => grid.append(card(p)));
    lista.append(grid);
  }

  function card(p) {
    const card = el('a', {
      class: 'tile project' + (p.destaque ? ' big' : ''),
      href: `projeto.html?repo=${encodeURIComponent(p.repo)}`
    });

    if (p.capa) {
      const img = el('img', { src: raw(p.repo, p.capa), alt: '', loading: 'lazy' });
      img.addEventListener('error', () => img.parentElement.remove());
      card.append(el('div', { class: 'project-cover' }, img));
    }

    card.append(
      el('div', { class: 'project-body' },
        el('span', { class: 'project-tag' }, el('span', {}, p.tag), el('span', { class: 'arrow', 'aria-hidden': 'true' }, '↗')),
        el('h3', {}, p.nome || p.repo),
        el('p', {}, p.resumo)
      )
    );
    return card;
  }

  document.getElementById('ano').textContent = new Date().getFullYear();

  // card azul: alterna os projetos em destaque a cada 5 s, com fade
  const destaque = document.getElementById('destaque');
  if (destaque) {
    const slides = [...destaque.querySelectorAll('.feature-slide')];
    const dots = [...destaque.querySelectorAll('.feature-dots i')];
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let atual = 0, pausado = false;

    const mostrar = i => {
      atual = i;
      slides.forEach((s, j) => {
        s.classList.toggle('is-active', j === i);
        s.setAttribute('aria-hidden', j === i ? 'false' : 'true');
      });
      dots.forEach((d, j) => d.classList.toggle('is-active', j === i));
      const repo = slides[i].dataset.repo;
      destaque.href = `projeto.html?repo=${encodeURIComponent(repo)}`;
      destaque.setAttribute('aria-label', `Projeto em destaque: ${repo}`);
    };

    ['mouseenter', 'focusin'].forEach(ev => destaque.addEventListener(ev, () => { pausado = true; }));
    ['mouseleave', 'focusout'].forEach(ev => destaque.addEventListener(ev, () => { pausado = false; }));

    if (slides.length > 1 && !calmo) {
      setInterval(() => {
        if (!pausado && !document.hidden) mostrar((atual + 1) % slides.length);
      }, 5000);
    }
  }
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
