function Footer() {
  return (
    <footer className="footer">
        <p className="footer-brand">HANGOVER</p>
        <p className="footer-text">Music discovery for the songs that linger.</p>
        <p className="footer-text">© {new Date().getFullYear()} HANGOVER</p>
      </footer>

  );
}

export default Footer;