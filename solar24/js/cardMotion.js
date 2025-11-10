const card = document.getElementById('solarCard');

document.addEventListener('mousemove', e => {
  const x = (window.innerWidth / 2 - e.pageX) / 30;
  const y = (window.innerHeight / 2 - e.pageY) / 30;
  card.style.transform = `rotateY(${x}deg) rotateX(${-y}deg) scale(1.05)`;
});

document.addEventListener('mouseleave', () => {
  card.style.transform = `rotateY(0deg) rotateX(0deg) scale(1)`;
});
