/* Dados compartilhados pelo README; a apresentação editorial permanece local. */
(() => {
  const controls = document.getElementById('githubControls');
  const button = document.getElementById('githubLoad');
  const status = document.getElementById('githubStatus');
  if (!controls || !button || !status) return;
  const owner = 'MarceloRodrigues1853';
  const feedUrl = `https://raw.githubusercontent.com/${owner}/${owner}/main/data/github.json`;
  const projects = [...document.querySelectorAll('.curated-projects .project-card')].flatMap(card => {
    const link = [...card.querySelectorAll('a[href]')].find(a => a.href.startsWith(`https://github.com/${owner}/`));
    if (!link) return [];
    const name = new URL(link.href).pathname.split('/')[2];
    return /^[a-zA-Z0-9_.-]+$/.test(name) ? [{ card, name }] : [];
  });
  if (!projects.length) return;
  controls.hidden = false;
  button.textContent = 'Consultar dados sincronizados';
  let lastAttempt = null;

  async function getJson(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(url, {
        signal: controller.signal, headers: { Accept: 'application/json' }, credentials: 'omit', cache: 'no-cache'
      });
      if (!response.ok) throw new Error(String(response.status));
      return await response.json();
    } finally { clearTimeout(timer); }
  }

  function syncIdentity(profile) {
    if (!profile || typeof profile.name !== 'string' || !profile.name.trim() || profile.name.length > 100) return;
    document.querySelectorAll('.hero__name, .header__logo-text').forEach(node => { node.textContent = profile.name; });
    const caption = document.querySelector('.profile-caption');
    if (caption?.firstChild?.nodeType === 3) caption.firstChild.nodeValue = `${profile.name} `;
    if (!document.querySelector('[data-local-career-focus]') && typeof profile.career_focus === 'string' && profile.career_focus.trim() && profile.career_focus.length <= 100) {
      const subtitle = document.querySelector('.hero__subtitle');
      if (subtitle?.firstChild?.nodeType === 3) subtitle.firstChild.nodeValue = `${profile.career_focus}.`;
      document.title = `${profile.name} | ${profile.career_focus}`;
    }
    const contacts = profile.contacts;
    if (!contacts || typeof contacts !== 'object') return;
    const allowed = {
      linkedin: url => url.protocol === 'https:' && url.hostname === 'www.linkedin.com' && /^\/in\/[a-zA-Z0-9_-]+\/$/.test(url.pathname),
      github: url => url.href === `https://github.com/${owner}`,
      email: url => url.protocol === 'mailto:' && /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(url.pathname)
    };
    Object.entries(allowed).forEach(([key, validate]) => {
      try {
        if (typeof contacts[key] !== 'string') return;
        const target = new URL(contacts[key]);
        if (target.username || target.password || target.search || target.hash || !validate(target)) return;
        document.querySelectorAll('a[href]').forEach(link => {
          const current = new URL(link.href);
          let match = false;
          if (key === 'linkedin') match = current.hostname === 'www.linkedin.com' && /^\/in\/(marcelorodriguesdev1853|marcelo-rodrigues-12724a1b7)\/$/.test(current.pathname);
          if (key === 'github') match = current.href.replace(/\/$/, '') === `https://github.com/${owner}`;
          if (key === 'email') match = current.protocol === 'mailto:' && current.pathname.toLowerCase() === 'marcelo180886@gmail.com';
          if (!match) return;
          const label = link.querySelector('small');
          if (key === 'email' && label?.textContent.toLowerCase() === current.pathname.toLowerCase()) label.textContent = target.pathname;
          link.href = target.href;
        });
      } catch { /* Um contato inválido não altera os links locais. */ }
    });
  }

  function showMetadata(card, repo, source) {
    if (typeof repo.pushed_at !== 'string' || !repo.pushed_at) throw new Error('Missing date');
    const date = new Date(repo.pushed_at);
    if (!Number.isFinite(date.getTime())) throw new Error('Invalid date');
    const parts = [`Último push: ${date.toLocaleDateString('pt-BR')}`];
    if (typeof repo.language === 'string' && repo.language.length <= 40) parts.push(`Linguagem principal: ${repo.language}`);
    const stars = repo.stars ?? repo.stargazers_count;
    if (Number.isInteger(stars) && stars >= 0) parts.push(`Stars: ${stars}`);
    if (repo.archived === true) parts.push('Repositório arquivado');
    parts.push(source);
    let metadata = card.querySelector('.github-metadata');
    if (!metadata) {
      metadata = document.createElement('p');
      metadata.className = 'github-metadata source-note';
      card.querySelector('.project-card__body').append(metadata);
    }
    metadata.textContent = parts.join(' · ');
  }

  button.addEventListener('click', async () => {
    if (lastAttempt !== null && Date.now() - lastAttempt < 15000) {
      status.textContent = 'Aguarde alguns segundos antes de tentar novamente. Os projetos locais continuam disponíveis.';
      return;
    }
    lastAttempt = Date.now();
    button.disabled = true;
    status.textContent = 'Consultando os dados compartilhados com o README…';
    controls.setAttribute('aria-busy', 'true');
    let feed = null;
    try {
      try {
        const data = await getJson(feedUrl);
        if (data.schema_version !== 1 || data.owner !== owner || !Array.isArray(data.repositories) || !data.repositories.every(repo => repo && typeof repo.full_name === 'string' && repo.full_name.startsWith(owner + '/'))) throw new Error('Invalid feed');
        const collected = new Date(data.collected_at);
        if (!Number.isFinite(collected.getTime()) || collected.getTime() > Date.now() + 300000) throw new Error('Invalid date');
        feed = { data, date: collected.toLocaleDateString('pt-BR') };
        syncIdentity(data.profile);
      } catch { /* O GitHub continua sendo a alternativa quando o feed não carrega. */ }
      let directCount = 0;
      const results = await Promise.allSettled(projects.map(async ({ card, name }) => {
        const cached = feed?.data.repositories.find(repo => repo.full_name?.toLowerCase() === `${owner}/${name}`.toLowerCase());
        if (cached) {
          try { showMetadata(card, cached, `Dados de ${feed.date}`); return; }
          catch { /* Tentar o repositório diretamente se o registro estiver incompleto. */ }
        }
        const repo = await getJson(`https://api.github.com/repos/${owner}/${encodeURIComponent(name)}`);
        if (repo.full_name?.toLowerCase() !== `${owner}/${name}`.toLowerCase() || repo.private === true) throw new Error('Unexpected repository');
        showMetadata(card, repo, 'Consulta direta ao GitHub');
        directCount += 1;
      }));
      const count = results.filter(result => result.status === 'fulfilled').length;
      status.textContent = `${count} de ${projects.length} projetos consultados. ` +
        (feed ? `Dados compartilhados com o README coletados em ${feed.date}. ` : 'O arquivo sincronizado não está disponível; consulta alternativa ao GitHub. ') +
        (directCount && feed ? `${directCount} consultas diretas complementares. ` : '') +
        (count < projects.length ? 'Algumas consultas falharam ou excederam o tempo. ' : '') +
        'As descrições e demos locais permanecem disponíveis.';
      if (count === projects.length) button.textContent = 'Dados consultados nesta visita';
    } finally {
      controls.removeAttribute('aria-busy');
      if (button.textContent !== 'Dados consultados nesta visita') button.disabled = false;
    }
  });
})();
