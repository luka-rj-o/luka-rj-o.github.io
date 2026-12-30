import { Navbar } from './components/Navbar';
import { useRoute } from './router';
import { HomeView } from './views/HomeView';
import { CaseStudyView } from './views/CaseStudyView';
import { GantryView } from './views/GantryView';

export default function App() {
  const route = useRoute();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar route={route} />
      <div style={{ flex: 1 }}>
        {route.view === 'home' && <HomeView />}
        {route.view === 'work' && <CaseStudyView slug={route.slug} />}
        {route.view === 'gantry' && <GantryView />}
      </div>
    </div>
  );
}
