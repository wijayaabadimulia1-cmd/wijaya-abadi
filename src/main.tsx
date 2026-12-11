import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import OwnerDashboard from './components/OwnerDashboard.tsx';
import './index.css';
import './themes/wijaya-enerjik/theme.css';
import './themes/wijaya-abadi-modern/theme.css';
import './themes/wijaya-sport/theme.css';
import './themes/wijaya-meriah/theme.css';
import './themes/astra-honda-red-white/theme.css';
import './themes/honda-tokyo-racing-edition/theme.css';
import './themes/astra-honda-november-edition/theme.css';
import './themes/astra-honda-electric-flame-edition/theme.css';
import './themes/showcase-wijaya-2/theme.css';
import './themes/showcase-wijaya-2/appearance-fixes.css';
import './themes/showcase-wijaya-2/visual-balance-fixes.css';
import './themes/showcase-wijaya-2/catalog-grid-fix.css';
import './themes/showcase-wijaya-2/button-spacing-fix.css';
import './themes/showcase-wijaya-2/discovery-promo-fix.css';
import './themes/showcase-wijaya-2/promo-right-layout.css';
import './themes/showcase-wijaya-2/hero-fold-fix.css';
import './themes/wijaya-meriah/appearance-fixes.css';
import './themes/wijaya-meriah/light-layout-fixes.css';
import './themes/wijaya-meriah/left-alignment-fix.css';
import './themes/wijaya-meriah/category-text-contrast.css';
import './themes/wijaya-meriah/catalog-promo-visibility.css';
import './themes/showcase-wijaya-2/promo-section-bottom.css';
import './themes/showcase-wijaya-2/hero-controls-light-fix.css';
import './themes/promo-claim-size.css';
import './themes/showcase-wijaya-2/mobile-navbar-fit.css';

const RootView = window.location.pathname.replace(/\/+$/, '') === '/owner-dashboard'
  ? <OwnerDashboard />
  : <App />;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {RootView}
  </StrictMode>,
);
