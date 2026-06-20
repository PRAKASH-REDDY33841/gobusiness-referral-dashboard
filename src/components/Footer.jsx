const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-brand">
          Go Business
        </div>
        <nav className="footer-nav" aria-label="Footer">
          <a href="#about" className="footer-link">About</a>
          <a href="#privacy" className="footer-link">Privacy</a>
        </nav>
        <div className="footer-copyright">
          © 2024 Go Business. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
