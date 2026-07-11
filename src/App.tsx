import { useState } from 'react';
import {
  CampaignMode,
  continueCampaign,
  startNewCampaign,
} from './components/CampaignMode';
import { FreeMode } from './components/FreeMode';
import { Menu } from './components/Menu';
import { hasCampaignSave } from './game/campaign';
import type { AppScreen, CampaignSave } from './game/types';
import './styles.css';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('menu');
  const [campaignSave, setCampaignSave] = useState<CampaignSave | null>(null);
  const [hasSave, setHasSave] = useState(() => hasCampaignSave());

  function goMenu() {
    setHasSave(hasCampaignSave());
    setCampaignSave(null);
    setScreen('menu');
  }

  function handleNewCampaign() {
    const save = startNewCampaign();
    setCampaignSave(save);
    setHasSave(true);
    setScreen('campaign');
  }

  function handleContinue() {
    const save = continueCampaign();
    if (!save) {
      setHasSave(false);
      return;
    }
    setCampaignSave(save);
    setScreen('campaign');
  }

  if (screen === 'menu') {
    return (
      <Menu
        hasSave={hasSave}
        onCampaign={handleNewCampaign}
        onContinue={handleContinue}
        onFree={() => setScreen('free')}
      />
    );
  }

  if (screen === 'free') {
    return <FreeMode onMenu={goMenu} />;
  }

  if (screen === 'campaign' && campaignSave) {
    return (
      <CampaignMode
        key={campaignSave.puzzles[0]?.id ?? 'campaign'}
        initialSave={campaignSave}
        onMenu={goMenu}
      />
    );
  }

  return null;
}
