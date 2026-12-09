import TonightLogo from './TonightLogo';

import './ProjectTile.css';

/** Drawn visuals a live tile can show instead of a cover image. */
const VISUALS = {
  'tonight-logo': () => (
    <div className="tile__logo-field tile__logo-field--night" aria-hidden="true">
      <TonightLogo className="tile__logo" withWordmark={false} />
    </div>
  ),
  'mls-crest': () => (
    <div className="tile__logo-field tile__logo-field--pitch" aria-hidden="true">
      <img className="tile__crest" src="projects/mls/crest.png" alt="" />
    </div>
  ),
  'talpeye-logo': () => (
    <div className="tile__logo-field tile__logo-field--glow" aria-hidden="true">
      <img className="tile__wordmark" src="projects/talpeye/logo.png" alt="" />
    </div>
  ),
};

/**
 * One project: a rounded rectangle (circles were dropped). On the home page every card is the same size.
 * Live projects show a drawn visual or a cover; upcoming ones show a slow, blurred colour field.
 */
export default function ProjectTile({ project }) {
  const isLive = project.status === 'live';
  const tags = isLive ? project.tags : [...project.tags, 'soon'];
  const Visual = VISUALS[project.visual];

  let media;
  if (Visual) {
    media = <Visual />;
  } else if (isLive) {
    media = <img className="tile__cover" src={project.cover} alt="" loading="lazy" />;
  } else {
    media = (
      <div className={`tile__field tile__field--${project.palette}`} aria-hidden="true">
        <span className="tile__blob tile__blob--a" />
        <span className="tile__blob tile__blob--b" />
        <span className="tile__blob tile__blob--c" />
      </div>
    );
  }

  const content = (
    <>
      {media}

      <div className={`tile__label${Visual ? ' tile__label--bottom' : ''}`}>
        {/* A drawn logo already names the project, so its title is only read by screen readers. */}
        <h2 className={`tile__title${Visual ? ' visually-hidden' : ''}`}>
          {isLive ? project.title : `(${project.id})`}
        </h2>
        <p className="tile__tags">{tags.map((tag) => `#${tag}`).join(' ')}</p>
      </div>
    </>
  );

  const className = `tile tile--${project.shape}${isLive ? ' tile--live' : ''}`;

  if (isLive && project.href) {
    const external = project.href.startsWith('http');
    return (
      <a
        className={className}
        href={project.href}
        aria-label={`${project.title}, ${project.tags.join(', ')}`}
        {...(external && { target: '_blank', rel: 'noreferrer' })}
      >
        {content}
      </a>
    );
  }

  return (
    <article className={className} aria-label={isLive ? `${project.title}, ${project.tags.join(', ')}` : undefined}>
      {content}
    </article>
  );
}
