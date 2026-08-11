import { useState } from "react";


export default function ProductImageGallery({ images, name }) {
  const [active, setActive] = useState(0);
  if (!images || images.length === 0) return null;

  const prev = () => setActive((i) => (i === 0 ? images.length - 1 : i - 1));
  const next = () => setActive((i) => (i === images.length - 1 ? 0 : i + 1));

  return (
    <div className="pd-gallery">
      <div className="pd-gallery-main">
        {images.length > 1 && (
          <button type="button" className="gallery-arrow left" onClick={prev} aria-label="Previous image">
            ‹
          </button>
        )}
        <img src={images[active]} alt={`${name} — view ${active + 1}`} />
        {images.length > 1 && (
          <button type="button" className="gallery-arrow right" onClick={next} aria-label="Next image">
            ›
          </button>
        )}
      </div>
      {images.length > 1 && (
        <div className="pd-gallery-thumbs">
          {images.map((url, idx) => (
            <button
              key={url + idx}
              type="button"
              className={`pd-gallery-thumb ${idx === active ? "active" : ""}`}
              onClick={() => setActive(idx)}
            >
              <img src={url} alt={`${name} thumbnail ${idx + 1}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}