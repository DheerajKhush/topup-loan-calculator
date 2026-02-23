import './Footer.css';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>About LoanMerge</h3>
            <p>LoanMerge Reality Checker helps you analyze loan consolidation offers and understand the true cost of consolidating multiple loans into one.</p>
          </div>
          <div className="footer-section">
            <h3>Features</h3>
            <ul>
              <li>Multiple loan analysis</li>
              <li>Real-time consolidation scenarios</li>
              <li>Visual EMI comparisons</li>
              <li>Secure & Private</li>
            </ul>
          </div>
          <div className="footer-section">
            <h3>Learn More</h3>
            <ul>
              <li>Understand EMI</li>
              <li>Loan consolidation</li>
              <li>Financial planning</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {currentYear} LoanMerge. All rights reserved.</p>
          <p>Built with <span className="heart">❤️</span> to help you make smarter decisions.</p>
        </div>
      </div>
    </footer>
  );
}
