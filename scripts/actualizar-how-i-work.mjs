// The original is maintained separately. Only the generated page belongs in the site.
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const input = resolve(process.argv[2] || join(homedir(), 'Documents', 'Presentacion Trabajo Martech', 'index.html'));
const output = fileURLToPath(new URL('../how-i-work.html', import.meta.url));
const source = readFileSync(input, 'utf8');

// Reject incompatible exports before replacing the last working page.
if (source.includes('portfolio-nav') || !source.includes('</head>') || !source.includes('</html>') ||
    !['shell', 'language', 'map', 'viewport', 'routes', 'career', 'qa', 'lab'].every(id => source.includes('id="' + id + '"'))) {
  throw new Error('El HTML no parece una presentación MarTech compatible. Se conservó la página anterior.');
}
if (/<(?:script|img|iframe)\b[^>]*\bsrc\s*=|<link\b[^>]*rel=["']stylesheet/i.test(source)) {
  throw new Error('La presentación ahora tiene recursos externos. Revisa sus rutas antes de actualizar.');
}
for (const [, code] of source.matchAll(/<script>([\s\S]*?)<\/script>/gi)) {
  new Script(code, { filename: input });
}

const integration = `<!-- Generado con la tarea Actualizar How I Work. Editar la presentación original. -->
<link rel="icon" href="assets/img/favicon.webp">
<meta name="description" content="Explore how Diego Poblete connects web and app measurement, marketing automation, analytics and campaign optimization.">
<meta property="og:title" content="How I Work · Diego Poblete">
<meta property="og:description" content="From measurement to optimization. Explore my interactive MarTech map.">
<meta property="og:image" content="https://diegopobleteweb.netlify.app/foto%20Diego.jpg">
<meta property="og:url" content="https://diegopobleteweb.netlify.app/how-i-work">
<style media="(prefers-reduced-motion: no-preference)">@view-transition { navigation: auto; }</style>
<link rel="stylesheet" href="assets/css/page-transitions.css" />
<link rel="stylesheet" href="assets/css/how-i-work.css">
<script defer src="assets/js/how-i-work.js"></script>
<script defer src="assets/js/analytics.js"></script>`;

const nav = `<nav class="portfolio-nav" aria-label="Portfolio">
  <a class="menu__link portfolio-home" href="home.html"><span aria-hidden="true">←</span> <span data-es="Portafolio">Portfolio</span></a>
  <button type="button" aria-controls="portfolio-pages" aria-expanded="false">
    <span data-es="Cómo trabajo">How I Work</span> <span aria-hidden="true">☰</span>
  </button>
  <div id="portfolio-pages">
    <a class="menu__link" href="aboutme.html" data-es="Sobre mí">About Me</a>
    <a class="menu__link" href="how-i-work.html" aria-current="page" data-es="Cómo trabajo">How I Work</a>
    <a class="menu__link" href="resume.html" data-es="Currículum">Resume</a>
    <a class="menu__link" href="project.html" data-es="Proyectos y casos de negocio">Projects &amp; Business Cases</a>
    <a class="menu__link" href="books.html" data-es="Libros">Books</a>
    <a class="menu__link" href="movies-and-series.html" data-es="Películas y series">Movies &amp; Series</a>
    <a class="menu__link" href="courses.html" data-es="Cursos">Courses</a>
    <a class="menu__link" href="contact.html" data-es="Contacto">Contact</a>
  </div>
</nav>`;

const mobileNotice = `<section class="desktop-notice" aria-labelledby="desktop-notice-title">
  <div class="desktop-notice__card">
    <span class="desktop-notice__icon" aria-hidden="true">▣</span>
    <h1 id="desktop-notice-title" data-es="Disponible en computador">Available on desktop</h1>
    <p data-es="Esta experiencia interactiva no está disponible en teléfonos. Visítala desde un computador para explorar el mapa completo.">This interactive experience is not available on phones. Visit it on a computer to explore the full map.</p>
    <a href="home.html" data-es="Volver al portafolio">Back to portfolio</a>
  </div>
</section>`;

const page = source.replace('</head>', integration + '\n</head>')
  .replace(/<body\b[^>]*>/i, tag => tag + '\n' + nav + '\n' + mobileNotice);
if (!page.includes(nav)) throw new Error('Falta la etiqueta body en la presentación.');
writeFileSync(output + '.tmp', page);
renameSync(output + '.tmp', output);
console.log('How I Work actualizado desde ' + input + '. No se ha publicado.');
