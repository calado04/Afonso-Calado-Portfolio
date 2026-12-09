import useSmoothScroll from './hooks/useSmoothScroll';
import useRoute from './hooks/useRoute';

import SkyToGlow from './components/background/SkyToGlow';
import Header from './components/ui/Header';
import FooterBar from './components/ui/FooterBar';

import Intro from './sections/Intro';
import Work from './sections/Work';
import About from './sections/About';
import ProjectTonight from './sections/ProjectTonight';
import ProjectTalpeye from './sections/ProjectTalpeye';
import ProjectMls from './sections/ProjectMls';
import Resume from './sections/Resume';

export default function App() {
  useSmoothScroll();
  const route = useRoute();

  return (
    <>
      <SkyToGlow />
      <Header route={route} />

      <main>
        {route === 'tonight' && <ProjectTonight />}
        {route === 'talpeye' && <ProjectTalpeye />}
        {route === 'mls' && <ProjectMls />}
        {route === 'resume' && <Resume />}
        {route === 'home' && (
          <>
            <Intro />
            <About />
            <Work />
          </>
        )}
      </main>

      <FooterBar />
    </>
  );
}
