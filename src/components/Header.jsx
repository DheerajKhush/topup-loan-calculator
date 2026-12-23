import { Link } from 'react-router-dom';
import './Header.css';

export default function Header() {
  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="Top-Up Loan Reality Checker" className="logo-image" />
          <div className="logo-text-wrapper">
            <span className="logo-brand">LoanMerge</span>
            <span className="logo-tagline">Reality Checker</span>
          </div>
        </Link>
        <nav className="nav">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/calculator" className="nav-link">Analyze</Link>
        </nav>
      </div>
    </header>
  );
}
