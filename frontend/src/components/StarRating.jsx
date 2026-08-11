
export default function StarRating({ rating, onChange, readOnly = false, size = 22 }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className={`star-rating ${readOnly ? "read-only" : ""}`}>
      {stars.map((star) => (
        <button
          key={star}
          type="button"
          className={`star ${star <= rating ? "filled" : ""}`}
          style={{ fontSize: size }}
          disabled={readOnly}
          onClick={() => onChange && onChange(star)}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}