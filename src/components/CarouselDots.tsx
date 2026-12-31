/* The dots under the About gallery: its only control and its only position
 * marker (the arrows and the n/N badge came off, Kian, Dec 2026).
 *
 * Each dot is a real <button>, so the set is reachable by keyboard and each
 * one is announced. `aria-current` marks the active slide rather than
 * `aria-selected`, which belongs to a tablist, and a tablist would promise
 * arrow-key navigation that this does not have. */
function CarouselDots({
  count,
  index,
  onSelect,
  itemLabel,
}: {
  count: number
  index: number
  onSelect: (i: number) => void
  /** Singular noun for the aria-label, e.g. "photo" or "figure". */
  itemLabel: string
}) {
  return (
    <div className="carousel-dots">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          className={`carousel-dot${i === index ? ' carousel-dot-on' : ''}`}
          aria-label={`Go to ${itemLabel} ${i + 1} of ${count}`}
          aria-current={i === index}
          onClick={() => onSelect(i)}
        >
          {/* The mark is an inner span, not the button itself: the button
              stays a ~24px touch target while the dot it draws stays 7px. A
              7px button would be unhittable with a finger. */}
          <span className="carousel-dot-mark" aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}

export default CarouselDots
