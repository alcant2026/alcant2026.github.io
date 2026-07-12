const USER = 'alcant2026';

async function getReadme(repo) {
  try {
    const r = await fetch(`https://api.github.com/repos/${USER}/${repo}/readme`);
    if (!r.ok) return null;
    const d = await r.json();
    const text = atob(d.content.replace(/\n/g, ''));
    return text.split('\n').slice(0, 3).join(' ').substring(0, 120);
  } catch {
    return null;
  }
}

async function loadProjects() {
  const grid = document.getElementById('projects-grid');
  grid.innerHTML = '<div class="loading">carregando...</div>';

  try {
    const r = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&sort=updated`);
    const repos = await r.json();
    const keep = ['Trocaria', 'cred30', 'cred30-invest', 'CredGrup', 'CredGrup-front', 'studio', 'PostPay-Social', 'bot-trade'];
    const own = repos.filter(r => keep.includes(r.name));

    const data = await Promise.all(
      own.map(async r => {
        const readme = await getReadme(r.name);
        return {
          name: r.name,
          desc: readme || r.description || 'sem descrição',
          lang: r.language,
          stars: r.stargazers_count,
          forks: r.forks_count,
          url: r.html_url,
          updated: new Date(r.updated_at).toLocaleDateString('pt-BR'),
        };
      })
    );

    grid.innerHTML = '';
    data.forEach(p => {
      const card = document.createElement('div');
      card.className = 'project-card';
      card.dataset.lang = p.lang || 'outro';
      card.innerHTML = `
        ${p.lang ? `<span class="lang">${p.lang}</span>` : ''}
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="project-meta">
          <span><i data-lucide="star" size="13"></i> ${p.stars}</span>
          <span><i data-lucide="git-fork" size="13"></i> ${p.forks}</span>
          <span><i data-lucide="calendar" size="13"></i> ${p.updated}</span>
        </div>
      `;
      card.addEventListener('click', () => window.open(p.url, '_blank'));
      grid.appendChild(card);
    });

    lucide.createIcons();
  } catch {
    grid.innerHTML = '<div class="loading">erro ao carregar :/</div>';
  }
}

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    document.querySelectorAll('.project-card').forEach(c => {
      c.classList.toggle('hidden', f !== 'all' && c.dataset.lang !== f);
    });
  });
});

loadProjects();
