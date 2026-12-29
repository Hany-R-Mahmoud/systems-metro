const params = new URLSearchParams(location.search);
const landing = document.querySelector('#landing');
const gameRoute = () => !['', '#challenge', '#lines'].includes(location.hash);
if (gameRoute() || params.has('play') || params.get('hook') === '1' || params.has('seed')) {
  landing.remove();
  document.querySelector('#app').hidden = false;
  import('./main.js');
} else {
  landing.hidden = false;
  window.addEventListener('hashchange', () => {
    if (gameRoute()) location.reload();
  });
  import('./landing.js');
}
