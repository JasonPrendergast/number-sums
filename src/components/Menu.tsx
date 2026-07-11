type MenuProps = {
  hasSave: boolean;
  onCampaign: () => void;
  onContinue: () => void;
  onFree: () => void;
};

export function Menu({ hasSave, onCampaign, onContinue, onFree }: MenuProps) {
  return (
    <div className="app menu-screen">
      <header className="header">
        <h1 className="title">Number Sums</h1>
        <p className="subtitle">
          Circle numbers so each row and column matches its target. Marks are
          permanent — left-click to circle, right-click to erase.
        </p>
      </header>

      <div className="menu-actions">
        {hasSave && (
          <button type="button" className="btn primary menu-btn" onClick={onContinue}>
            Continue Campaign
          </button>
        )}
        <button type="button" className="btn primary menu-btn" onClick={onCampaign}>
          {hasSave ? 'New Campaign' : 'Campaign'}
        </button>
        <button type="button" className="btn menu-btn" onClick={onFree}>
          Free Mode
        </button>
      </div>

      <p className="menu-hint">
        Campaign: 99 puzzles. Fail and you restart at level 1. Progress is saved
        on this device.
      </p>
    </div>
  );
}
