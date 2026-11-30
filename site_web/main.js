const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saida = 'cubic-bezier(.215, .61, .355, 1)';

const blocos = document.querySelectorAll('[data-anima]');
const mostrar = bloco => {
  bloco.classList.add('visivel');
  if (reduzir) return;
  [...bloco.children].forEach((filho, k) => filho.animate(
    [{ opacity: 0, transform: 'translateY(100px)' }, { opacity: 1, transform: 'none' }],
    { duration: 800, delay: k * 80, easing: saida, fill: 'backwards' }
  ));
};
const pendentes = new Set(blocos);
const conferir = () => {
  for (const bloco of pendentes) {
    if (bloco.getBoundingClientRect().top > innerHeight * 0.9) continue;
    pendentes.delete(bloco);
    mostrar(bloco);
  }
  if (pendentes.size) return;
  removeEventListener('scroll', conferir);
  removeEventListener('resize', conferir);
};
addEventListener('scroll', conferir, { passive: true });
addEventListener('resize', conferir);
addEventListener('load', conferir);
conferir();
