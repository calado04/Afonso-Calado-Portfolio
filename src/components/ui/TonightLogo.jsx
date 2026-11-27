import './TonightLogo.css';

/*
 * Tonight's app mark, redrawn as vector from the promo's end frame:
 * a white map pin with a four-point star cut in black.
 * viewBox units: pin circle r = 123 centred at (123, 123), tip at (123, 321).
 */
const PIN = 'M123 321 L26.6 199.4 A123 123 0 1 1 219.4 199.4 Z';
const STAR = 'M123 58 Q135 113 190 125 Q135 137 123 192 Q111 137 56 125 Q111 113 123 58 Z';

export default function TonightLogo({ withWordmark = true, className = '' }) {
  return (
    <div className={`tonight-logo ${className}`.trim()}>
      <svg className="tonight-logo__pin" viewBox="-6 -6 258 336" role="img" aria-label="Tonight logo">
        <path d={PIN} fill="#fff" stroke="#fff" strokeWidth="8" strokeLinejoin="round" />
        <path d={STAR} fill="#09090d" />
      </svg>

      {withWordmark && (
        <span className="tonight-logo__word" aria-hidden="true">
          Tonight
        </span>
      )}
    </div>
  );
}
