/*
 * Static frame of the MLS score bug (same 486×37 layout as the animated promo):
 * clock, home colour, team names and score, away colour.
 */
export default function MlsBoard({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 486 37"
      role="img"
      aria-label="Scoreboard: ATL 1, MIA 0, 67 minutes"
      style={{ display: 'block', height: 'auto', filter: 'drop-shadow(0 12px 24px rgba(0,0,0,.55))' }}
      fontFamily="'Barlow Condensed', 'Arial Narrow', sans-serif"
      fontWeight="700"
    >
      <rect width="103" height="37" fill="#000" />
      <text x="51.5" y="26.4" textAnchor="middle" fill="#fff" fontSize="22" letterSpacing=".6">
        67:12
      </text>
      <rect x="103" width="38" height="37" fill="#762130" />
      <rect x="141" width="152" height="37" fill="#DCDCDC" />
      <rect x="296" width="152" height="37" fill="#DCDCDC" />
      <rect x="293" width="1" height="37" fill="#888" />
      <rect x="295" width="1" height="37" fill="#888" />
      <rect x="448" width="38" height="37" fill="#D5849D" />
      <text x="158" y="27" fontSize="24" fill="#000" letterSpacing=".4">
        ATL
      </text>
      <text x="280" y="27.2" textAnchor="end" fontSize="25" fill="#000">
        1
      </text>
      <text x="308.5" y="27.2" fontSize="25" fill="#000">
        0
      </text>
      <text x="429" y="27" textAnchor="end" fontSize="24" fill="#000" letterSpacing=".4">
        MIA
      </text>
    </svg>
  );
}
