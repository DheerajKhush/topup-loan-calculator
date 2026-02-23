import './ResultCard.css';

export default function ResultCard({ title, value, icon, highlight }) {
  return (
    <div className={`result-card ${highlight ? 'highlight' : ''}`}>
      <div className="card-icon">{icon}</div>
      <div className="card-content">
        <h5 className="card-title">{title}</h5>
        <p className="card-value">{value}</p>
      </div>
    </div>
  );
}
