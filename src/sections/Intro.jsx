import SplitText from '../components/reactbits/SplitText';
import { intro } from '../data/profile';

import './Intro.css';

/** One paragraph, top-left, sharing a row with the nav — like the reference. */
export default function Intro() {
  return (
    <section id="intro" className="intro edge">
      <SplitText
        text={intro}
        tag="h1"
        className="intro__text"
        splitType="words"
        effect="blur"
        trigger="load"
        delay={22}
        duration={1}
        textAlign="left"
      />
    </section>
  );
}
