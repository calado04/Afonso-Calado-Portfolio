import './FooterBar.css';

/** Fixed bottom strip, as in the reference: year · projects · tags. */
export default function FooterBar() {
  return (
    <div className="footer-bar edge">
      <span className="caps">{new Date().getFullYear()} ©</span>
      <a className="caps link-underline" href="#work">
        Projects &gt;
      </a>
      <span className="caps footer-bar__tags">#ui #motion</span>
    </div>
  );
}
