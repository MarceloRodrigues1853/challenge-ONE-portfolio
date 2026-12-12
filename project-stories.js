/* Amplia a leitura das decisões locais; sem JavaScript, os details continuam úteis. */
(() => {
  const dialog = document.getElementById('projectStory');
  const content = document.getElementById('projectStoryContent');
  if (!dialog || !content || typeof dialog.showModal !== 'function') return;
  let trigger = null;
  const closeButton = dialog.querySelector('.project-story__close');
  if (!closeButton) return;

  function cloneLocal(node) {
    const copy = node.cloneNode(true);
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach(child => child.removeAttribute('id'));
    return copy;
  }

  document.querySelectorAll('.curated-projects .project-card').forEach((card, index) => {
    const details = card.querySelector('.project-decisions');
    const summary = details?.querySelector('summary');
    const title = card.querySelector('.project-card__title');
    const description = card.querySelector('.project-card__description');
    if (!details || !summary || !title || !description) return;
    summary.textContent = 'Por dentro do projeto';
    summary.setAttribute('aria-haspopup', 'dialog');
    summary.setAttribute('aria-controls', dialog.id);
    summary.addEventListener('click', event => {
      // Um details já aberto por outra forma continua usando seu fechamento nativo.
      if (details.open) return;
      event.preventDefault();
      trigger = summary;
      const heading = document.createElement('h2');
      heading.id = 'projectStoryTitle';
      heading.textContent = title.textContent;
      const number = document.createElement('p');
      number.className = 'project-story__number';
      number.textContent = `PROJETO ${String(index + 1).padStart(2, '0')}`;
      const intro = document.createElement('div');
      intro.className = 'project-story__intro';
      const cover = card.querySelector('.project-card__image-container, .project-cover');
      if (cover) intro.append(cloneLocal(cover));
      const overview = document.createElement('div');
      const label = card.querySelector('.project-label');
      if (label) overview.append(cloneLocal(label));
      overview.append(heading, cloneLocal(description));
      const tags = card.querySelector('.project-card__tags');
      if (tags) overview.append(cloneLocal(tags));
      intro.append(overview);
      const decisions = document.createElement('section');
      decisions.className = 'project-story__decisions';
      const decisionsTitle = document.createElement('h3');
      decisionsTitle.textContent = 'Escolhas de desenvolvimento';
      decisions.append(decisionsTitle);
      [...details.children].filter(child => child !== summary)
        .forEach(child => decisions.append(cloneLocal(child)));
      content.replaceChildren(number, intro, decisions);
      const note = card.querySelector('.project-note');
      if (note) content.append(cloneLocal(note));
      const actions = card.querySelector('.project-card__actions');
      if (actions) content.append(cloneLocal(actions));
      dialog.showModal();
      document.documentElement.classList.add('project-story-open');
      dialog.scrollTop = 0;
    });
  });
  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('project-story-open');
    trigger?.focus({ preventScroll: true });
  });
})();
