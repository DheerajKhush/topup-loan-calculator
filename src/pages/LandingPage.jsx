import { Link } from 'react-router-dom';
import './LandingPage.css';

export default function LandingPage() {
  return (
    <div className="landing-page">
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            <span className="highlight-text">LoanMerge</span>
            <br />
            Smart Loan Consolidation Checker
          </h1>
          <p className="hero-subtitle">
            Merge multiple loans into one. Analyze consolidation scenarios and see EMI changes, total costs, and savings in real-time. Make smarter financial decisions today.
          </p>
          <Link to="/calculator" className="cta-button">
            Start Analyzing Now
          </Link>
        </div>
        <div className="hero-image">
          <div className="illustration">📊💰🔍</div>
        </div>
      </section>

      <section className="features">
        <h2>Why Use LoanMerge?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📈</div>
            <h3>Real Scenario Comparison</h3>
            <p>Compare status quo vs multiple top-up tenure options side-by-side with charts.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🎯</div>
            <h3>Add Multiple Loans</h3>
            <p>Input all your existing loans to see the real benefit of consolidation.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💡</div>
            <h3>Instant Calculations</h3>
            <p>See EMI changes, cash flow impact, and total interest savings in real-time.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🔒</div>
            <h3>Your Privacy</h3>
            <p>All calculations are done locally. Your data never leaves your browser.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Visual Charts</h3>
            <p>Beautiful charts showing outflow comparison and monthly timeline.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">✨</div>
            <h3>Smart Analysis</h3>
            <p>Get clear reality-check insights to make better consolidation decisions.</p>
          </div>
        </div>
      </section>

      <section className="how-it-works">
        <h2>How It Works</h2>
        <div className="steps-grid">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Add Your Loans</h3>
            <p>Enter each existing loan with EMI, tenure remaining, and pre-closure amount.</p>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <h3>Enter Top-Up Terms</h3>
            <p>Input processing fees, extra cash needed, and interest rate offered.</p>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <h3>Compare Scenarios</h3>
            <p>Analyze multiple tenure options and see how they impact your finances.</p>
          </div>
          <div className="step">
            <div className="step-number">4</div>
            <h3>Make Decisions</h3>
            <p>Get detailed insights to decide if top-up consolidation makes sense for you.</p>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <h2>Ready to Merge Your Loans?</h2>
        <p>Use LoanMerge to analyze consolidation options and make data-driven financial decisions.</p>
        <Link to="/calculator" className="cta-button-large">
          Try LoanMerge Now
        </Link>
      </section>
    </div>
  );
}
