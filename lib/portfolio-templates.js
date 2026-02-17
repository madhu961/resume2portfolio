// Portfolio Template Generators
// Each template takes extracted resume JSON and returns HTML/CSS/JS

const escapeHtml = (str) => {
  if (!str) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

// Template 1: Minimal Clean (White, Simple)
export function generateMinimalTemplate(data) {
  const { basics, summary, skills, experience, projects, education, certifications } = data
  
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${escapeHtml(basics?.name)}'s Portfolio - ${escapeHtml(basics?.title)}">
  <meta property="og:title" content="${escapeHtml(basics?.name)} - Portfolio">
  <meta property="og:description" content="${escapeHtml(summary?.slice(0, 150))}">
  <meta property="og:type" content="website">
  <title>${escapeHtml(basics?.name)} - Portfolio</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <nav class="nav">
    <div class="nav-container">
      <a href="#" class="nav-logo">${escapeHtml(basics?.name?.split(' ')[0] || 'Portfolio')}</a>
      <div class="nav-links">
        <a href="#about">About</a>
        <a href="#experience">Experience</a>
        <a href="#projects">Projects</a>
        <a href="#contact">Contact</a>
      </div>
    </div>
  </nav>

  <header class="hero">
    <div class="hero-content">
      <h1>${escapeHtml(basics?.name)}</h1>
      <p class="hero-title">${escapeHtml(basics?.title)}</p>
      <p class="hero-location">${escapeHtml(basics?.location)}</p>
      <div class="hero-links">
        ${basics?.links?.linkedin ? `<a href="${escapeHtml(basics.links.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>` : ''}
        ${basics?.links?.github ? `<a href="${escapeHtml(basics.links.github)}" target="_blank" rel="noopener">GitHub</a>` : ''}
        ${basics?.links?.website ? `<a href="${escapeHtml(basics.links.website)}" target="_blank" rel="noopener">Website</a>` : ''}
      </div>
    </div>
  </header>

  <section id="about" class="section">
    <div class="container">
      <h2>About Me</h2>
      <p class="about-text">${escapeHtml(summary)}</p>
      
      <div class="skills-grid">
        ${Object.entries(skills || {}).filter(([_, v]) => Array.isArray(v) && v.length > 0).map(([category, items]) => `
        <div class="skill-category">
          <h3>${escapeHtml(category.charAt(0).toUpperCase() + category.slice(1))}</h3>
          <div class="skill-tags">
            ${items.map(skill => `<span class="skill-tag">${escapeHtml(skill)}</span>`).join('')}
          </div>
        </div>
        `).join('')}
      </div>
    </div>
  </section>

  <section id="experience" class="section section-alt">
    <div class="container">
      <h2>Experience</h2>
      <div class="timeline">
        ${(experience || []).map(exp => `
        <div class="timeline-item">
          <div class="timeline-header">
            <h3>${escapeHtml(exp.role)}</h3>
            <span class="timeline-company">${escapeHtml(exp.company)}</span>
            <span class="timeline-date">${escapeHtml(exp.start)} - ${escapeHtml(exp.end || 'Present')}</span>
          </div>
          <ul class="timeline-bullets">
            ${(exp.bullets || []).map(bullet => `<li>${escapeHtml(bullet)}</li>`).join('')}
          </ul>
        </div>
        `).join('')}
      </div>
    </div>
  </section>

  <section id="projects" class="section">
    <div class="container">
      <h2>Projects</h2>
      <div class="projects-grid">
        ${(projects || []).map(proj => `
        <div class="project-card">
          <h3>${escapeHtml(proj.name)}</h3>
          <p>${escapeHtml(proj.description)}</p>
          ${proj.tech?.length ? `<div class="project-tech">${proj.tech.map(t => `<span>${escapeHtml(t)}</span>`).join('')}</div>` : ''}
          ${proj.link ? `<a href="${escapeHtml(proj.link)}" target="_blank" rel="noopener" class="project-link">View Project →</a>` : ''}
        </div>
        `).join('')}
      </div>
    </div>
  </section>

  <section id="education" class="section section-alt">
    <div class="container">
      <h2>Education</h2>
      <div class="education-list">
        ${(education || []).map(edu => `
        <div class="education-item">
          <h3>${escapeHtml(edu.degree)}</h3>
          <p class="education-school">${escapeHtml(edu.school)}</p>
          <span class="education-date">${escapeHtml(edu.start)} - ${escapeHtml(edu.end)}</span>
        </div>
        `).join('')}
      </div>
      
      ${certifications?.length ? `
      <h2 style="margin-top: 3rem;">Certifications</h2>
      <ul class="certifications-list">
        ${certifications.map(cert => `<li>${escapeHtml(cert)}</li>`).join('')}
      </ul>
      ` : ''}
    </div>
  </section>

  <section id="contact" class="section">
    <div class="container">
      <h2>Get In Touch</h2>
      <p class="contact-text">I'm always open to new opportunities and collaborations.</p>
      <div class="contact-info">
        ${basics?.email ? `<a href="mailto:${escapeHtml(basics.email)}" class="contact-link">📧 ${escapeHtml(basics.email)}</a>` : ''}
        ${basics?.phone ? `<a href="tel:${escapeHtml(basics.phone)}" class="contact-link">📱 ${escapeHtml(basics.phone)}</a>` : ''}
      </div>
    </div>
  </section>

  <footer class="footer">
    <p>© ${new Date().getFullYear()} ${escapeHtml(basics?.name)}. Built with Resume2Portfolio.</p>
  </footer>

  <script src="script.js"></script>
</body>
</html>`

  const css = `/* Minimal Clean Template */
:root {
  --primary: #2563eb;
  --primary-dark: #1d4ed8;
  --text: #1f2937;
  --text-light: #6b7280;
  --bg: #ffffff;
  --bg-alt: #f9fafb;
  --border: #e5e7eb;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  color: var(--text);
  line-height: 1.6;
  background: var(--bg);
}

.container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 2rem;
}

/* Navigation */
.nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: rgba(255,255,255,0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border);
  z-index: 100;
}

.nav-container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-logo {
  font-weight: 700;
  font-size: 1.25rem;
  color: var(--text);
  text-decoration: none;
}

.nav-links a {
  margin-left: 2rem;
  text-decoration: none;
  color: var(--text-light);
  font-weight: 500;
  transition: color 0.2s;
}

.nav-links a:hover {
  color: var(--primary);
}

/* Hero */
.hero {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 6rem 2rem 4rem;
}

.hero h1 {
  font-size: 3.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.hero-title {
  font-size: 1.5rem;
  color: var(--primary);
  margin-bottom: 0.5rem;
}

.hero-location {
  color: var(--text-light);
  margin-bottom: 1.5rem;
}

.hero-links a {
  display: inline-block;
  margin: 0 0.75rem;
  padding: 0.5rem 1.25rem;
  background: var(--primary);
  color: white;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 500;
  transition: background 0.2s;
}

.hero-links a:hover {
  background: var(--primary-dark);
}

/* Sections */
.section {
  padding: 5rem 0;
}

.section-alt {
  background: var(--bg-alt);
}

.section h2 {
  font-size: 2rem;
  margin-bottom: 2rem;
  text-align: center;
}

/* About & Skills */
.about-text {
  max-width: 700px;
  margin: 0 auto 3rem;
  text-align: center;
  font-size: 1.1rem;
  color: var(--text-light);
}

.skills-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 2rem;
}

.skill-category h3 {
  font-size: 1rem;
  margin-bottom: 0.75rem;
  color: var(--primary);
}

.skill-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.skill-tag {
  padding: 0.25rem 0.75rem;
  background: var(--bg-alt);
  border: 1px solid var(--border);
  border-radius: 20px;
  font-size: 0.875rem;
}

/* Timeline */
.timeline {
  max-width: 800px;
  margin: 0 auto;
}

.timeline-item {
  padding: 1.5rem 0;
  border-bottom: 1px solid var(--border);
}

.timeline-item:last-child {
  border-bottom: none;
}

.timeline-header h3 {
  font-size: 1.25rem;
  margin-bottom: 0.25rem;
}

.timeline-company {
  color: var(--primary);
  font-weight: 500;
}

.timeline-date {
  display: block;
  color: var(--text-light);
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.timeline-bullets {
  margin-top: 1rem;
  padding-left: 1.5rem;
}

.timeline-bullets li {
  margin-bottom: 0.5rem;
  color: var(--text-light);
}

/* Projects */
.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
}

.project-card {
  padding: 1.5rem;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 12px;
  transition: box-shadow 0.2s;
}

.project-card:hover {
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.project-card h3 {
  margin-bottom: 0.75rem;
}

.project-card p {
  color: var(--text-light);
  margin-bottom: 1rem;
}

.project-tech {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.project-tech span {
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  background: var(--bg-alt);
  border-radius: 4px;
}

.project-link {
  color: var(--primary);
  text-decoration: none;
  font-weight: 500;
}

/* Education */
.education-list {
  max-width: 600px;
  margin: 0 auto;
}

.education-item {
  padding: 1rem 0;
  text-align: center;
}

.education-school {
  color: var(--text-light);
}

.education-date {
  font-size: 0.875rem;
  color: var(--text-light);
}

.certifications-list {
  max-width: 600px;
  margin: 0 auto;
  padding-left: 1.5rem;
}

.certifications-list li {
  margin-bottom: 0.5rem;
}

/* Contact */
.contact-text {
  text-align: center;
  margin-bottom: 2rem;
  color: var(--text-light);
}

.contact-info {
  display: flex;
  justify-content: center;
  gap: 2rem;
  flex-wrap: wrap;
}

.contact-link {
  color: var(--text);
  text-decoration: none;
  font-weight: 500;
}

.contact-link:hover {
  color: var(--primary);
}

/* Footer */
.footer {
  padding: 2rem;
  text-align: center;
  border-top: 1px solid var(--border);
  color: var(--text-light);
  font-size: 0.875rem;
}

/* Responsive */
@media (max-width: 768px) {
  .hero h1 { font-size: 2.5rem; }
  .hero-title { font-size: 1.25rem; }
  .nav-links { display: none; }
  .hero-links a { display: block; margin: 0.5rem 0; }
}
`

  const js = `// Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// Nav background on scroll
window.addEventListener('scroll', () => {
  const nav = document.querySelector('.nav');
  if (window.scrollY > 50) {
    nav.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
  } else {
    nav.style.boxShadow = 'none';
  }
});
`

  return { html, css, js, name: 'minimal' }
}

// Template 2: Modern Dark (Hero + Cards)
export function generateModernDarkTemplate(data) {
  const { basics, summary, skills, experience, projects, education, certifications } = data
  
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${escapeHtml(basics?.name)}'s Portfolio">
  <meta property="og:title" content="${escapeHtml(basics?.name)} - Portfolio">
  <meta property="og:description" content="${escapeHtml(summary?.slice(0, 150))}">
  <title>${escapeHtml(basics?.name)} - Portfolio</title>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div class="gradient-bg"></div>
  
  <nav class="nav">
    <a href="#" class="logo">${escapeHtml(basics?.name?.split(' ')[0])}</a>
    <div class="nav-links">
      <a href="#about">About</a>
      <a href="#experience">Experience</a>
      <a href="#projects">Projects</a>
      <a href="#contact" class="btn-nav">Contact</a>
    </div>
  </nav>

  <header class="hero">
    <div class="hero-content">
      <span class="hero-tag">Portfolio</span>
      <h1>${escapeHtml(basics?.name)}</h1>
      <p class="hero-title">${escapeHtml(basics?.title)}</p>
      <p class="hero-summary">${escapeHtml(summary?.slice(0, 200))}${summary?.length > 200 ? '...' : ''}</p>
      <div class="hero-cta">
        <a href="#projects" class="btn-primary">View Work</a>
        <a href="#contact" class="btn-secondary">Get in Touch</a>
      </div>
      <div class="hero-social">
        ${basics?.links?.github ? `<a href="${escapeHtml(basics.links.github)}" target="_blank">GitHub</a>` : ''}
        ${basics?.links?.linkedin ? `<a href="${escapeHtml(basics.links.linkedin)}" target="_blank">LinkedIn</a>` : ''}
      </div>
    </div>
  </header>

  <section id="about" class="section">
    <div class="container">
      <h2 class="section-title"><span>01.</span> About Me</h2>
      <div class="about-grid">
        <div class="about-text">
          <p>${escapeHtml(summary)}</p>
        </div>
        <div class="skills-container">
          <h3>Tech Stack</h3>
          <div class="skills-list">
            ${Object.entries(skills || {}).flatMap(([_, items]) => 
              Array.isArray(items) ? items.slice(0, 12) : []
            ).map(skill => `<span class="skill-pill">${escapeHtml(skill)}</span>`).join('')}
          </div>
        </div>
      </div>
    </div>
  </section>

  <section id="experience" class="section">
    <div class="container">
      <h2 class="section-title"><span>02.</span> Experience</h2>
      <div class="experience-cards">
        ${(experience || []).map((exp, i) => `
        <div class="exp-card" style="animation-delay: ${i * 0.1}s">
          <div class="exp-header">
            <h3>${escapeHtml(exp.role)}</h3>
            <span class="exp-company">@ ${escapeHtml(exp.company)}</span>
          </div>
          <span class="exp-date">${escapeHtml(exp.start)} - ${escapeHtml(exp.end || 'Present')}</span>
          <ul class="exp-bullets">
            ${(exp.bullets || []).slice(0, 4).map(b => `<li>${escapeHtml(b)}</li>`).join('')}
          </ul>
        </div>
        `).join('')}
      </div>
    </div>
  </section>

  <section id="projects" class="section">
    <div class="container">
      <h2 class="section-title"><span>03.</span> Projects</h2>
      <div class="projects-grid">
        ${(projects || []).map((proj, i) => `
        <div class="project-card" style="animation-delay: ${i * 0.1}s">
          <div class="project-content">
            <h3>${escapeHtml(proj.name)}</h3>
            <p>${escapeHtml(proj.description)}</p>
            <div class="project-tech">
              ${(proj.tech || []).map(t => `<span>${escapeHtml(t)}</span>`).join('')}
            </div>
            ${proj.link ? `<a href="${escapeHtml(proj.link)}" target="_blank" class="project-link">View Project →</a>` : ''}
          </div>
        </div>
        `).join('')}
      </div>
    </div>
  </section>

  <section id="education" class="section">
    <div class="container">
      <h2 class="section-title"><span>04.</span> Education</h2>
      <div class="edu-grid">
        ${(education || []).map(edu => `
        <div class="edu-card">
          <h3>${escapeHtml(edu.degree)}</h3>
          <p>${escapeHtml(edu.school)}</p>
          <span>${escapeHtml(edu.start)} - ${escapeHtml(edu.end)}</span>
        </div>
        `).join('')}
      </div>
      ${certifications?.length ? `
      <div class="certs">
        <h3>Certifications</h3>
        <div class="certs-list">
          ${certifications.map(c => `<span class="cert-badge">${escapeHtml(c)}</span>`).join('')}
        </div>
      </div>
      ` : ''}
    </div>
  </section>

  <section id="contact" class="section contact-section">
    <div class="container">
      <h2 class="section-title"><span>05.</span> Get In Touch</h2>
      <p class="contact-text">I'm currently open to new opportunities. Whether you have a question or just want to say hi, feel free to reach out!</p>
      <a href="mailto:${escapeHtml(basics?.email)}" class="btn-primary btn-lg">Say Hello</a>
    </div>
  </section>

  <footer class="footer">
    <p>Designed & Built by ${escapeHtml(basics?.name)}</p>
  </footer>

  <script src="script.js"></script>
</body>
</html>`

  const css = `/* Modern Dark Template */
:root {
  --bg: #0a0a0a;
  --bg-card: #111111;
  --text: #e4e4e7;
  --text-muted: #71717a;
  --accent: #a855f7;
  --accent-hover: #9333ea;
  --gradient-1: #a855f7;
  --gradient-2: #3b82f6;
}

* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  font-family: 'Space Grotesk', sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.7;
  overflow-x: hidden;
}

.gradient-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(ellipse at 20% 20%, rgba(168, 85, 247, 0.15) 0%, transparent 50%),
              radial-gradient(ellipse at 80% 80%, rgba(59, 130, 246, 0.1) 0%, transparent 50%);
  pointer-events: none;
  z-index: -1;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

/* Navigation */
.nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 3rem;
  background: rgba(10, 10, 10, 0.8);
  backdrop-filter: blur(20px);
  z-index: 100;
}

.logo {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text);
  text-decoration: none;
}

.nav-links a {
  margin-left: 2rem;
  color: var(--text-muted);
  text-decoration: none;
  transition: color 0.2s;
}

.nav-links a:hover { color: var(--accent); }

.btn-nav {
  padding: 0.5rem 1rem !important;
  background: var(--accent) !important;
  color: white !important;
  border-radius: 6px;
}

/* Hero */
.hero {
  min-height: 100vh;
  display: flex;
  align-items: center;
  padding: 8rem 3rem 4rem;
}

.hero-content { max-width: 800px; }

.hero-tag {
  display: inline-block;
  padding: 0.5rem 1rem;
  background: rgba(168, 85, 247, 0.2);
  color: var(--accent);
  border-radius: 20px;
  font-size: 0.875rem;
  margin-bottom: 1.5rem;
}

.hero h1 {
  font-size: 4rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  background: linear-gradient(135deg, var(--text) 0%, var(--accent) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-title {
  font-size: 2rem;
  color: var(--text-muted);
  margin-bottom: 1.5rem;
}

.hero-summary {
  font-size: 1.1rem;
  color: var(--text-muted);
  max-width: 600px;
  margin-bottom: 2rem;
}

.hero-cta {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
}

.btn-primary {
  padding: 1rem 2rem;
  background: var(--accent);
  color: white;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s;
}

.btn-primary:hover {
  background: var(--accent-hover);
  transform: translateY(-2px);
}

.btn-secondary {
  padding: 1rem 2rem;
  background: transparent;
  color: var(--accent);
  text-decoration: none;
  border: 1px solid var(--accent);
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s;
}

.btn-secondary:hover {
  background: rgba(168, 85, 247, 0.1);
}

.btn-lg {
  padding: 1.25rem 2.5rem;
  font-size: 1.1rem;
}

.hero-social a {
  color: var(--text-muted);
  text-decoration: none;
  margin-right: 1.5rem;
  transition: color 0.2s;
}

.hero-social a:hover { color: var(--accent); }

/* Sections */
.section {
  padding: 6rem 0;
}

.section-title {
  font-size: 1.75rem;
  margin-bottom: 3rem;
}

.section-title span {
  color: var(--accent);
  margin-right: 0.5rem;
}

/* About */
.about-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 4rem;
  align-items: start;
}

.about-text p {
  color: var(--text-muted);
  font-size: 1.1rem;
}

.skills-container h3 {
  margin-bottom: 1rem;
  color: var(--text-muted);
}

.skills-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.skill-pill {
  padding: 0.5rem 1rem;
  background: var(--bg-card);
  border: 1px solid rgba(168, 85, 247, 0.3);
  border-radius: 20px;
  font-size: 0.875rem;
}

/* Experience */
.experience-cards {
  display: grid;
  gap: 1.5rem;
}

.exp-card {
  padding: 2rem;
  background: var(--bg-card);
  border: 1px solid rgba(255,255,255,0.05);
  border-radius: 12px;
  transition: transform 0.2s;
}

.exp-card:hover {
  transform: translateX(10px);
  border-color: var(--accent);
}

.exp-header {
  margin-bottom: 0.5rem;
}

.exp-header h3 {
  display: inline;
  font-size: 1.25rem;
}

.exp-company {
  color: var(--accent);
}

.exp-date {
  display: block;
  color: var(--text-muted);
  font-size: 0.875rem;
  margin-bottom: 1rem;
}

.exp-bullets {
  padding-left: 1.25rem;
}

.exp-bullets li {
  color: var(--text-muted);
  margin-bottom: 0.5rem;
}

/* Projects */
.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
}

.project-card {
  background: var(--bg-card);
  border: 1px solid rgba(255,255,255,0.05);
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s;
}

.project-card:hover {
  transform: translateY(-5px);
  border-color: var(--accent);
  box-shadow: 0 20px 40px rgba(168, 85, 247, 0.1);
}

.project-content {
  padding: 2rem;
}

.project-content h3 {
  margin-bottom: 0.75rem;
}

.project-content p {
  color: var(--text-muted);
  margin-bottom: 1rem;
}

.project-tech {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.project-tech span {
  font-size: 0.75rem;
  padding: 0.25rem 0.75rem;
  background: rgba(168, 85, 247, 0.1);
  color: var(--accent);
  border-radius: 4px;
}

.project-link {
  color: var(--accent);
  text-decoration: none;
  font-weight: 500;
}

/* Education */
.edu-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.edu-card {
  padding: 1.5rem;
  background: var(--bg-card);
  border-radius: 12px;
}

.edu-card h3 {
  margin-bottom: 0.5rem;
}

.edu-card p {
  color: var(--text-muted);
}

.edu-card span {
  font-size: 0.875rem;
  color: var(--text-muted);
}

.certs h3 {
  margin-bottom: 1rem;
}

.certs-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.cert-badge {
  padding: 0.5rem 1rem;
  background: rgba(168, 85, 247, 0.1);
  border: 1px solid var(--accent);
  border-radius: 20px;
  font-size: 0.875rem;
}

/* Contact */
.contact-section {
  text-align: center;
}

.contact-text {
  max-width: 500px;
  margin: 0 auto 2rem;
  color: var(--text-muted);
}

/* Footer */
.footer {
  padding: 2rem;
  text-align: center;
  color: var(--text-muted);
  font-size: 0.875rem;
}

/* Responsive */
@media (max-width: 768px) {
  .hero h1 { font-size: 2.5rem; }
  .hero-title { font-size: 1.5rem; }
  .about-grid { grid-template-columns: 1fr; }
  .nav-links { display: none; }
  .hero-cta { flex-direction: column; }
}
`

  const js = `// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    e.preventDefault();
    document.querySelector(anchor.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' });
  });
});

// Intersection Observer for animations
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.exp-card, .project-card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'all 0.5s ease';
  observer.observe(el);
});
`

  return { html, css, js, name: 'modern-dark' }
}

// Template 3: Data/Engineering Theme
export function generateDataEngTemplate(data) {
  const { basics, summary, skills, experience, projects, education, certifications } = data
  
  const yearsExp = experience?.length > 0 ? 
    Math.max(1, new Date().getFullYear() - parseInt(experience[experience.length-1]?.start?.match(/\d{4}/)?.[0] || new Date().getFullYear())) : 0
  const projectCount = projects?.length || 0
  const skillCount = Object.values(skills || {}).flat().filter(Boolean).length

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${escapeHtml(basics?.name)} - ${escapeHtml(basics?.title)}">
  <title>${escapeHtml(basics?.name)} | ${escapeHtml(basics?.title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <nav class="sidebar">
    <div class="sidebar-header">
      <span class="avatar">${escapeHtml(basics?.name?.split(' ').map(n => n[0]).join('') || 'U')}</span>
      <h2>${escapeHtml(basics?.name?.split(' ')[0])}</h2>
    </div>
    <ul class="sidebar-nav">
      <li><a href="#metrics">// Metrics</a></li>
      <li><a href="#timeline">// Timeline</a></li>
      <li><a href="#stack">// Stack</a></li>
      <li><a href="#projects">// Projects</a></li>
      <li><a href="#connect">// Connect</a></li>
    </ul>
    <div class="sidebar-footer">
      ${basics?.links?.github ? `<a href="${escapeHtml(basics.links.github)}" target="_blank">GH</a>` : ''}
      ${basics?.links?.linkedin ? `<a href="${escapeHtml(basics.links.linkedin)}" target="_blank">LI</a>` : ''}
    </div>
  </nav>

  <main class="main-content">
    <header class="header">
      <div class="terminal-bar">
        <span class="dot red"></span>
        <span class="dot yellow"></span>
        <span class="dot green"></span>
        <span class="terminal-title">portfolio.exe</span>
      </div>
      <div class="terminal-content">
        <p class="prompt"><span class="user">visitor</span>@portfolio:~$ cat about.txt</p>
        <h1>${escapeHtml(basics?.name)}</h1>
        <p class="role">${escapeHtml(basics?.title)}</p>
        <p class="location">📍 ${escapeHtml(basics?.location || 'Remote')}</p>
        <p class="bio">${escapeHtml(summary)}</p>
      </div>
    </header>

    <section id="metrics" class="section">
      <h2 class="section-title">$ ./metrics.sh</h2>
      <div class="metrics-grid">
        <div class="metric-card">
          <span class="metric-value">${yearsExp}+</span>
          <span class="metric-label">Years Experience</span>
        </div>
        <div class="metric-card">
          <span class="metric-value">${projectCount}</span>
          <span class="metric-label">Projects</span>
        </div>
        <div class="metric-card">
          <span class="metric-value">${skillCount}</span>
          <span class="metric-label">Technologies</span>
        </div>
        <div class="metric-card">
          <span class="metric-value">${experience?.length || 0}</span>
          <span class="metric-label">Positions</span>
        </div>
      </div>
    </section>

    <section id="timeline" class="section">
      <h2 class="section-title">$ git log --oneline</h2>
      <div class="timeline">
        ${(experience || []).map((exp, i) => `
        <div class="timeline-item">
          <div class="timeline-marker">
            <span class="commit-hash">${String(i + 1).padStart(3, '0')}</span>
          </div>
          <div class="timeline-content">
            <div class="commit-header">
              <span class="commit-type">feat:</span> ${escapeHtml(exp.role)}
            </div>
            <p class="commit-company">${escapeHtml(exp.company)} • ${escapeHtml(exp.start)} - ${escapeHtml(exp.end || 'HEAD')}</p>
            <ul class="commit-changes">
              ${(exp.bullets || []).map(b => `<li>+ ${escapeHtml(b)}</li>`).join('')}
            </ul>
          </div>
        </div>
        `).join('')}
      </div>
    </section>

    <section id="stack" class="section">
      <h2 class="section-title">$ cat requirements.txt</h2>
      <div class="stack-grid">
        ${Object.entries(skills || {}).filter(([_, v]) => Array.isArray(v) && v.length > 0).map(([category, items]) => `
        <div class="stack-category">
          <h3># ${escapeHtml(category.toUpperCase())}</h3>
          <div class="stack-items">
            ${items.map(item => `<span class="stack-item">${escapeHtml(item)}</span>`).join('')}
          </div>
        </div>
        `).join('')}
      </div>
    </section>

    <section id="projects" class="section">
      <h2 class="section-title">$ ls -la ./projects/</h2>
      <div class="projects-list">
        ${(projects || []).map(proj => `
        <div class="project-row">
          <span class="project-perms">drwxr-xr-x</span>
          <span class="project-name">${escapeHtml(proj.name)}</span>
          <span class="project-desc">${escapeHtml(proj.description?.slice(0, 60))}${proj.description?.length > 60 ? '...' : ''}</span>
          ${proj.link ? `<a href="${escapeHtml(proj.link)}" target="_blank" class="project-link">[open]</a>` : ''}
        </div>
        `).join('')}
      </div>
    </section>

    <section id="education" class="section">
      <h2 class="section-title">$ cat education.log</h2>
      <div class="edu-list">
        ${(education || []).map(edu => `
        <div class="edu-item">
          <span class="edu-degree">${escapeHtml(edu.degree)}</span>
          <span class="edu-school">${escapeHtml(edu.school)}</span>
          <span class="edu-date">${escapeHtml(edu.start)} - ${escapeHtml(edu.end)}</span>
        </div>
        `).join('')}
      </div>
      ${certifications?.length ? `
      <div class="certs-section">
        <h3># Certifications</h3>
        ${certifications.map(c => `<span class="cert-tag">${escapeHtml(c)}</span>`).join('')}
      </div>
      ` : ''}
    </section>

    <section id="connect" class="section">
      <h2 class="section-title">$ ./connect.sh</h2>
      <div class="connect-box">
        <p class="prompt"><span class="user">visitor</span>@portfolio:~$ echo "Let's collaborate!"</p>
        <p class="output">Let's collaborate!</p>
        <div class="connect-links">
          <a href="mailto:${escapeHtml(basics?.email)}" class="connect-btn">📧 Email</a>
          ${basics?.links?.linkedin ? `<a href="${escapeHtml(basics.links.linkedin)}" target="_blank" class="connect-btn">💼 LinkedIn</a>` : ''}
          ${basics?.links?.github ? `<a href="${escapeHtml(basics.links.github)}" target="_blank" class="connect-btn">🐙 GitHub</a>` : ''}
        </div>
      </div>
    </section>

    <footer class="footer">
      <p>exit 0 | Built with Resume2Portfolio | © ${new Date().getFullYear()}</p>
    </footer>
  </main>

  <script src="script.js"></script>
</body>
</html>`

  const css = `/* Data/Engineering Theme */
:root {
  --bg: #0d1117;
  --bg-secondary: #161b22;
  --text: #c9d1d9;
  --text-muted: #8b949e;
  --accent: #58a6ff;
  --green: #3fb950;
  --yellow: #d29922;
  --red: #f85149;
  --purple: #bc8cff;
  --border: #30363d;
}

* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  font-family: 'Inter', sans-serif;
  background: var(--bg);
  color: var(--text);
  display: flex;
  min-height: 100vh;
}

/* Sidebar */
.sidebar {
  width: 200px;
  background: var(--bg-secondary);
  border-right: 1px solid var(--border);
  padding: 2rem 1rem;
  position: fixed;
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  text-align: center;
  margin-bottom: 2rem;
}

.avatar {
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, var(--accent), var(--purple));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1.25rem;
  margin: 0 auto 0.75rem;
}

.sidebar-header h2 {
  font-size: 1rem;
  font-family: 'JetBrains Mono', monospace;
}

.sidebar-nav {
  list-style: none;
  flex: 1;
}

.sidebar-nav li {
  margin-bottom: 0.5rem;
}

.sidebar-nav a {
  display: block;
  padding: 0.5rem;
  color: var(--text-muted);
  text-decoration: none;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.875rem;
  border-radius: 4px;
  transition: all 0.2s;
}

.sidebar-nav a:hover {
  background: var(--border);
  color: var(--accent);
}

.sidebar-footer {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

.sidebar-footer a {
  color: var(--text-muted);
  text-decoration: none;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.875rem;
}

.sidebar-footer a:hover { color: var(--accent); }

/* Main Content */
.main-content {
  flex: 1;
  margin-left: 200px;
  padding: 2rem 3rem;
  max-width: 1000px;
}

/* Terminal Header */
.header {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 8px;
  margin-bottom: 3rem;
  overflow: hidden;
}

.terminal-bar {
  background: var(--border);
  padding: 0.75rem 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.dot.red { background: var(--red); }
.dot.yellow { background: var(--yellow); }
.dot.green { background: var(--green); }

.terminal-title {
  margin-left: auto;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.terminal-content {
  padding: 2rem;
}

.prompt {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.875rem;
  color: var(--text-muted);
  margin-bottom: 1rem;
}

.user { color: var(--green); }

.terminal-content h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.role {
  font-size: 1.25rem;
  color: var(--accent);
  margin-bottom: 0.5rem;
}

.location {
  color: var(--text-muted);
  margin-bottom: 1rem;
}

.bio {
  color: var(--text-muted);
  line-height: 1.7;
}

/* Sections */
.section {
  margin-bottom: 4rem;
}

.section-title {
  font-family: 'JetBrains Mono', monospace;
  font-size: 1rem;
  color: var(--accent);
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--border);
}

/* Metrics */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
}

.metric-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 1.5rem;
  text-align: center;
}

.metric-value {
  display: block;
  font-size: 2.5rem;
  font-weight: 700;
  font-family: 'JetBrains Mono', monospace;
  color: var(--green);
}

.metric-label {
  font-size: 0.875rem;
  color: var(--text-muted);
}

/* Timeline */
.timeline {
  position: relative;
  padding-left: 80px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 30px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--border);
}

.timeline-item {
  position: relative;
  margin-bottom: 2rem;
}

.timeline-marker {
  position: absolute;
  left: -80px;
  width: 60px;
}

.commit-hash {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.75rem;
  color: var(--accent);
  background: var(--bg-secondary);
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
}

.timeline-content {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 1.5rem;
}

.commit-header {
  font-family: 'JetBrains Mono', monospace;
  margin-bottom: 0.5rem;
}

.commit-type { color: var(--purple); }

.commit-company {
  color: var(--text-muted);
  font-size: 0.875rem;
  margin-bottom: 1rem;
}

.commit-changes {
  list-style: none;
  font-size: 0.875rem;
  color: var(--text-muted);
}

.commit-changes li {
  margin-bottom: 0.25rem;
  font-family: 'JetBrains Mono', monospace;
}

.commit-changes li::before { color: var(--green); }

/* Stack */
.stack-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
}

.stack-category {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 1.5rem;
}

.stack-category h3 {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.875rem;
  color: var(--yellow);
  margin-bottom: 1rem;
}

.stack-items {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.stack-item {
  padding: 0.25rem 0.75rem;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 4px;
  font-size: 0.875rem;
  font-family: 'JetBrains Mono', monospace;
}

/* Projects */
.projects-list {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 8px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.875rem;
}

.project-row {
  display: grid;
  grid-template-columns: 100px 150px 1fr auto;
  gap: 1rem;
  padding: 1rem;
  border-bottom: 1px solid var(--border);
  align-items: center;
}

.project-row:last-child { border-bottom: none; }

.project-perms { color: var(--text-muted); }
.project-name { color: var(--accent); }
.project-desc { color: var(--text-muted); }
.project-link {
  color: var(--green);
  text-decoration: none;
}

/* Education */
.edu-list {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 8px;
  margin-bottom: 2rem;
}

.edu-item {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid var(--border);
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 1rem;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.875rem;
}

.edu-item:last-child { border-bottom: none; }

.edu-degree { color: var(--text); }
.edu-school { color: var(--text-muted); }
.edu-date { color: var(--accent); }

.certs-section h3 {
  font-family: 'JetBrains Mono', monospace;
  color: var(--yellow);
  margin-bottom: 1rem;
}

.cert-tag {
  display: inline-block;
  padding: 0.5rem 1rem;
  background: var(--bg-secondary);
  border: 1px solid var(--green);
  border-radius: 4px;
  margin: 0.25rem;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.875rem;
}

/* Connect */
.connect-box {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 2rem;
}

.connect-box .output {
  font-size: 1.5rem;
  margin: 1rem 0 2rem;
}

.connect-links {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.connect-btn {
  padding: 0.75rem 1.5rem;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text);
  text-decoration: none;
  font-family: 'JetBrains Mono', monospace;
  transition: all 0.2s;
}

.connect-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

/* Footer */
.footer {
  text-align: center;
  padding: 2rem;
  color: var(--text-muted);
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.75rem;
}

/* Responsive */
@media (max-width: 900px) {
  .sidebar { display: none; }
  .main-content { margin-left: 0; padding: 1rem; }
  .metrics-grid { grid-template-columns: repeat(2, 1fr); }
  .project-row { grid-template-columns: 1fr; gap: 0.25rem; }
  .edu-item { grid-template-columns: 1fr; }
}
`

  const js = `// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    e.preventDefault();
    document.querySelector(anchor.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' });
  });
});

// Typing effect for terminal
const bio = document.querySelector('.bio');
if (bio) {
  const text = bio.textContent;
  bio.textContent = '';
  let i = 0;
  const type = () => {
    if (i < text.length) {
      bio.textContent += text.charAt(i);
      i++;
      setTimeout(type, 10);
    }
  };
  setTimeout(type, 500);
}
`

  return { html, css, js, name: 'data-eng' }
}

// Main export function
export function generatePortfolio(data, templateName = 'minimal') {
  switch (templateName) {
    case 'modern-dark':
      return generateModernDarkTemplate(data)
    case 'data-eng':
      return generateDataEngTemplate(data)
    case 'minimal':
    default:
      return generateMinimalTemplate(data)
  }
}
