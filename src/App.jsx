import useSmoothScroll from './hooks/useSmoothScroll';
import useRoute from './hooks/useRoute';

import SkyToSpiral from './components/background/SkyToSpiral';
import Header from './components/ui/Header';
import FooterBar from './components/ui/FooterBar';

import Intro from './sections/Intro';
import Work from './sections/Work';
import About from './sections/About';
import ProjectTonight from './sections/ProjectTonight';
import ProjectMls from './sections/ProjectMls';

export default function App() {
  useSmoothScroll();
  const route = useRoute();

  return (
    <>
      <SkyToSpiral />
      <Header route={route} />

      <main>
        {route === 'tonight' && <ProjectTonight />}
        {route === 'mls' && <ProjectMls />}
        {route === 'home' && (
          <>
            <Intro />
            <Work />
            <About />
          </>
        )}
      </main>

      <FooterBar />
    </>
  );
}
