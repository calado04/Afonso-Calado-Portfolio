import useSmoothScroll from './hooks/useSmoothScroll';
import useRoute from './hooks/useRoute';

import SkyToSpiral from './components/background/SkyToSpiral';
import Header from './components/ui/Header';
import FooterBar from './components/ui/FooterBar';

import Intro from './sections/Intro';
import Work from './sections/Work';
import About from './sections/About';
import ProjectTonight from './sections/ProjectTonight';

export default function App() {
  useSmoothScroll();
  const route = useRoute();

  return (
    <>
      <SkyToSpiral />
      <Header route={route} />

      <main>
        {route === 'tonight' ? (
          <ProjectTonight />
        ) : (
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
