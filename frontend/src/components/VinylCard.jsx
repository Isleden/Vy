export default function VinylCard({ vinyl, onBuyClick }) {
  return (
    <div className="vinyl-card">
      <div className="vinyl-card-image">
        {vinyl.image_url ? (
          <img src={vinyl.image_url} alt={`${vinyl.title} cover`} />
        ) : (
          <div className="vinyl-card-placeholder">No Cover</div>
        )}
      </div>
      <div className="vinyl-card-body">
        <h3>{vinyl.title}</h3>
        <p className="vinyl-card-artist">{vinyl.artist}</p>
        <p className="vinyl-card-price">${vinyl.price}</p>
        <button className="submit-btn" onClick={() => onBuyClick(vinyl)}>
          Buy
        </button>
      </div>
    </div>
  );
}
