(() => {
  const section = document.querySelector('#pact');
  if (!section || typeof HTMLDialogElement === 'undefined') return;

  // Start frame of each recording in the 30 fps front-view videos.
  const films = {
    hurdle: {
      title: 'Hurdle crossing',
      chapters: [[0, 'Course 1'], [1164, 'Course 2'], [2948, 'Course 3'], [4906, 'Course 4']],
      description: 'The G1 crosses courses with different hurdle counts and spacing. Crossings play at 1×. Setup and turns play at 4×.'
    },
    window: {
      title: 'Window traversal',
      chapters: [[0, 'Flat sill'], [511, 'Raised sill'], [1223, 'Sloped corners']],
      description: 'The G1 leans under the frame while lifting each leg over the sill. Crossings play at 1× and setup at 4×. The recordings are silent.'
    },
    ladder: {
      title: 'Ladder climbing',
      chapters: [[0, 'Run 1'], [2743, 'Run 2']],
      description: 'The G1 climbs to the third rung and back down on ladders with parallel and tapered rails. Climbing plays at 1× and transitions at 4×.'
    }
  };
  const figures = {
    panorama: {
      title: 'Real-world traversal',
      detail: 'This composite shows three separate trials, each with its own policy. From left to right, the Unitree G1 steps through a window, clears hurdles and climbs a ladder.'
    },
    method: {
      title: 'How PACT works',
      detail: 'PACT plans where the hands and feet make contact, predicts paths between contacts, then assigns timing and solves for whole-body poses. We use those motions to train policies in simulation.'
    }
  };

  const player = document.querySelector('#pact-player');
  const video = player.querySelector('video');
  const chapters = player.querySelector('.pact-chapters');
  const warning = player.querySelector('.pact-error');
  const viewer = document.querySelector('#pact-image');
  const canvas = viewer.querySelector('.pact-canvas');
  const large = viewer.querySelector('img');
  const zoom = viewer.querySelector('#pact-zoom');

  for (const dialog of [viewer, player]) {
    dialog.querySelector('.pact-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) {
        const bounds = dialog.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
      }
    });
  }
  function setZoom(active) {
    canvas.classList.toggle('is-zoomed', active);
    zoom.setAttribute('aria-pressed', String(active));
    zoom.textContent = active ? 'Fit image' : 'Zoom in';
    canvas.scrollTo(0, 0);
  }
  zoom.addEventListener('click', () => setZoom(!canvas.classList.contains('is-zoomed')));
  large.addEventListener('click', event => {
    const rect = large.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const active = !canvas.classList.contains('is-zoomed');
    setZoom(active);
    if (active) canvas.scrollTo(x * large.clientWidth - canvas.clientWidth/2, y * large.clientHeight - canvas.clientHeight/2);
  });

  function markChapter() {
    if (!player.open) return;
    const frame = Math.floor((video.currentTime || 0) * 30 + 0.001);
    const list = chapters.children;
    for (let i = 0; i < list.length; i++) {
      const active = frame >= Number(list[i].dataset.frame) && (!list[i+1] || frame < Number(list[i+1].dataset.frame));
      list[i].setAttribute('aria-pressed', String(active));
    }
  }
  video.addEventListener('timeupdate', markChapter);
  video.addEventListener('seeked', markChapter);
  video.addEventListener('error', () => {
    if (player.open && video.error) warning.hidden = false;
  });
  function openFilm(link) {
    const key = link.dataset.domain;
    const film = films[key];
    player.dataset.domain = key;
    player.querySelector('h2').textContent = film.title;
    player.querySelector('.pact-note').textContent = film.description;
    chapters.replaceChildren();
    for (const [frame, title] of film.chapters) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.frame = String(frame);
      button.textContent = title;
      button.addEventListener('click', () => {
        video.currentTime = frame / 30;
        markChapter();
        video.play().catch(() => {});
      });
      chapters.append(button);
    }
    warning.hidden = true;
    warning.querySelector('a').href = link.href;
    video.src = link.href;
    video.muted = true;
    video.playbackRate = 1;
    player.showModal();
    video.play().catch(() => { /* Native controls remain available. */ });
    markChapter();
  }
  player.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  });
  section.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button > 0) return;
    if (link.dataset.figure) {
      event.preventDefault();
      const figure = figures[link.dataset.figure];
      viewer.querySelector('h2').textContent = figure.title;
      viewer.querySelector('.pact-note').textContent = figure.detail;
      large.alt = link.querySelector('img').alt;
      large.src = link.href;
      setZoom(false);
      viewer.showModal();
    } else if (link.dataset.domain) {
      event.preventDefault();
      openFilm(link);
    }
  });
})();
