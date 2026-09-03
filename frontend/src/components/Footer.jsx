import logo from '../assets/sonrisas-logo.svg'

function GithubIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path fill="currentColor" d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.56v-2.23c-3.22.7-3.9-1.37-3.9-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.17.08 1.78 1.2 1.78 1.2 1.04 1.77 2.72 1.26 3.38.96.1-.75.4-1.26.74-1.55-2.57-.29-5.27-1.28-5.27-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.71 5.38-5.29 5.67.42.36.79 1.07.79 2.16v3.2c0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .7Z" />
    </svg>
  )
}

function LinkedinIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V8.98h3.41v1.57h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.29ZM5.32 7.41a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.1 20.45H3.54V8.98H7.1v11.47Z" />
    </svg>
  )
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <img alt="Sonrisas" src={logo} />
          <p>Cuidamos tu sonrisa, simplificamos tus turnos.</p>
        </div>
        <section>
          <h2>Contactanos</h2>
          <address>
            <a href="tel:+543814659022">+54 381 465-9022</a>
            <a href="mailto:romerotobias616@gmail.com">romerotobias616@gmail.com</a>
            <span>San Martín 742, San Miguel de Tucumán</span>
          </address>
        </section>
        <section>
          <h2>Horarios</h2>
          <p>Lunes a viernes</p>
          <strong>09:00 a 18:00</strong>
          <span>Sábados y domingos: cerrado</span>
        </section>
        <section>
          <h2>Seguinos</h2>
          <div className="social-links">
            <a aria-label="Perfil de Tobias Romero en GitHub" href="https://github.com/tobii73?tab=repositories" rel="noreferrer" target="_blank"><GithubIcon /><span>GitHub</span></a>
            <a aria-label="Perfil de Tobias Romero en LinkedIn" href="https://www.linkedin.com/in/tobias-romero-9755b327a/" rel="noreferrer" target="_blank"><LinkedinIcon /><span>LinkedIn</span></a>
          </div>
        </section>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} Sonrisas. Todos los derechos reservados.</div>
    </footer>
  )
}
