/**
 * dfws-bridge.js — DFWS-Core Integration Bridge for DFWSpotify
 */

const CDN_BASE = (typeof window !== 'undefined' && window.__DFWS_CDN_BASE__)
  ? String(window.__DFWS_CDN_BASE__).replace(/\/+$/, '')
  : 'https://ui.dualsfwshield.be/DFWS-Core';

const [{ DFWSEngine }, { DFWSShell }] = await Promise.all([
  import(`${CDN_BASE}/js/dfws-engine.js`),
  import(`${CDN_BASE}/js/dfws-shell.js`)
]);

DFWSEngine.init({
  appId: 'dfwspotify',
  defaultStyle: 'liquid-glass',
  defaultPreset: 'ipa',
  accentColor: '#1DB954',
  syncHubUrl: `${CDN_BASE}/sync-hub.html`
});

DFWSShell.init({
  appId: 'dfwspotify',
  registryUrl: `${CDN_BASE}/apps-registry.json`
});

DFWSEngine.registerGlassTargets([
  { selector: '.main-header', kind: 'topbar', depth: 11, strength: 56, chromaticAberration: 3, blur: 2.5, saturate: 1.78, brightness: 1.06 },
  { selector: '.filter-bar.glass-panel', kind: 'floating', depth: 10, strength: 46, chromaticAberration: 2, blur: 2.5, saturate: 1.72, brightness: 1.05 }
]);

document.getElementById('btn-dfwspotify-switcher')?.addEventListener('click', () => {
  DFWSShell.openAppSwitcher();
});

document.getElementById('btn-dfwspotify-appearance')?.addEventListener('click', () => {
  const overlay = DFWSShell.openModal({
    title: 'Apparence & Thème DFWSpotify',
    content: '<div id="dfwspotify-dfws-panel"></div>',
    footer: '<button type="button" class="dfws-btn dfws-btn--primary dfws-btn--sm" data-dfws-modal-close>Fermer</button>',
    size: 'lg'
  });
  const mount = overlay?.querySelector('#dfwspotify-dfws-panel');
  if (mount) {
    DFWSEngine.renderSettingsPanel(mount, {
      onToast: (msg, type) => DFWSShell.toast(msg, { type })
    });
  }
});

// Sync Spotify analytics summary to Android Home-Screen Widget & Nothing Glyph Toy
function syncDFWSpotifyWidget() {
  try {
    const plugin = window.Capacitor?.Plugins?.DFWWidget;
    if (!plugin?.updateWidget) return;
    const hoursEl = document.querySelector('#total-hours, [data-stat="hours"]');
    const streamsEl = document.querySelector('#total-streams, [data-stat="streams"]');
    const artistEl = document.querySelector('#top-artist, .top-artist-name');
    const trackEl = document.querySelector('#top-track, .top-track-name');
    const totalHours = hoursEl?.textContent?.trim() || localStorage.getItem('dfwspotify_hours') || '0h';
    const totalStreams = streamsEl?.textContent?.trim() || localStorage.getItem('dfwspotify_streams') || '0';
    const topArtist = artistEl?.textContent?.trim() || localStorage.getItem('dfwspotify_top_artist') || 'Importez votre historique';
    const topTrack = trackEl?.textContent?.trim() || localStorage.getItem('dfwspotify_top_track') || 'Touchez pour analyser';
    if (totalHours !== '0h') localStorage.setItem('dfwspotify_hours', totalHours);
    if (totalStreams !== '0') localStorage.setItem('dfwspotify_streams', totalStreams);
    if (topArtist !== 'Importez votre historique') localStorage.setItem('dfwspotify_top_artist', topArtist);
    if (topTrack !== 'Touchez pour analyser') localStorage.setItem('dfwspotify_top_track', topTrack);
    plugin.updateWidget({
      totalHours,
      totalStreams,
      totalStreamsShort: totalStreams.replace(/\s+/g, ''),
      topArtist,
      topTrack
    }).catch(() => {});
  } catch (_) {}
}
setInterval(syncDFWSpotifyWidget, 15000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') syncDFWSpotifyWidget();
});
