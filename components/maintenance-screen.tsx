/**
 * Minimal full-page notice shown while the site is in maintenance mode.
 */
export function MaintenanceScreen() {
  return (
    <main className="maintenance-screen" aria-labelledby="maintenance-heading">
      <div className="maintenance-card">
        <span className="maintenance-badge">
          <span className="maintenance-dot" aria-hidden="true" />
          Maintenance
        </span>
        <h1 id="maintenance-heading">Under Maintenance</h1>
        <p>This site is temporarily unavailable while updates are in progress.</p>
      </div>
    </main>
  );
}
