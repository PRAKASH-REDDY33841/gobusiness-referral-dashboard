import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="container" style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
      <main className="card not-found-container fade-in">
        <div className="not-found-code">404</div>
        <h1 className="not-found-title">Page not found</h1>
        <p className="not-found-text">
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </p>
        <Link 
          to="/" 
          className="btn btn-primary"
          aria-label="Back to dashboard"
        >
          Back to dashboard
        </Link>
      </main>
    </div>
  );
};

export default NotFound;
