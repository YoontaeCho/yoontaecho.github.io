(() => {
  const toggle = document.querySelector('#switch-direction');
  const transfer = document.querySelector('#transfer');
  const phases = transfer.querySelectorAll('figcaption span');
  let fromTable = false;
  toggle.addEventListener('click', () => {
    // The same five poses illustrate either transfer. The midpoint stays fixed.
    const frames = Array.from(transfer.querySelectorAll('img')).reverse();
    transfer.querySelectorAll('li').forEach((step, i) => step.prepend(frames[i]));
    fromTable = !fromTable;
    phases[0].textContent = fromTable ? 'Pick from the table' : 'Pick from the pallet';
    phases[1].textContent = fromTable ? 'Place in the pallet' : 'Place on the table';
  });
  toggle.hidden = false;

  const player = document.querySelector('.demo-player');
  if (!player || !player.showModal) return;

  const video = player.querySelector('video');
  const title = player.querySelector('h2');
  const close = player.querySelector('button');
  for (const link of document.querySelectorAll('.bimanual .demo')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button > 0) return;
      event.preventDefault();
      title.textContent = link.querySelector('.demo-label')?.textContent || document.querySelector('#training').textContent;
      video.poster = link.querySelector('img').src;
      video.src = link.href;
      player.showModal();
      video.play().catch(() => { /* Leave native playback controls available. */ });
    });
  }
  close.addEventListener('click', () => player.close());
  player.addEventListener('click', event => {
    if (event.target === player) player.close();
  });
  player.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  });
})();
