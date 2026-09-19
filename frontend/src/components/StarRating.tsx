interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
}

const STAR_COUNT = 5;

export function StarRating({ value, onChange }: StarRatingProps) {
  const stars = Array.from({ length: STAR_COUNT }, (_, index) => index + 1);

  return (
    <div className="star-rating" role="radiogroup" aria-label="Rating">
      {stars.map((star) => (
        <button
          key={star}
          type="button"
          className={star <= value ? "star star--filled" : "star"}
          disabled={!onChange}
          onClick={() => onChange?.(star)}
          aria-checked={star === value}
          role="radio"
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
