<script>
  import { attached } from '../lib/stores';
  import { post } from '../lib/nui';
  
  export let apps = [];
  export let playerName = '';
  export let playerState = {};

  // أسماء الأجهزة المثبتة
  $: attachedNames = new Set(($attached || []).map(i => i.name));

  function isLocked(app) {
    const req = (app?.require?.openItems || app?.require?.items || []);
    if (!Array.isArray(req) || !req.length) return false;
    return req.some(n => !attachedNames.has(n));
  }

  function getRequiredItems(app) {
    const req = (app?.require?.openItems || app?.require?.items || []);
    if (!Array.isArray(req) || !req.length) return [];
    return req.filter(n => !attachedNames.has(n));
  }

  // توليد لونين حلقيين من نص id (hash محسن)
  function ringColors(id = 'app') {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = ((hash << 5) - hash + id.charCodeAt(i)) & 0xffffffff;
    }
    
    const hue1 = 190; // DZ Crew cyan
    const hue2 = 200; // slight variation
    
    return [
      `hsl(${hue1}, 100%, 50%)`,
      `hsl(${hue2}, 100%, 60%)`
    ];
  }

  async function openApp(app) {
    if (isLocked(app)) {
      console.log('[Nova] App locked, missing items:', getRequiredItems(app));
      return;
    }

    console.log('[Nova] Opening app:', app.id);
    
    try {
      // إرسال إشارة لفتح التطبيق
      if (app.action?.type === 'client_event' && app.action?.name) {
        await post('triggerClientEvent', {
          eventName: app.action.name,
          appId: app.id
        });
      } else if (app.action?.type === 'server_event' && app.action?.name) {
        await post('triggerServerEvent', {
          eventName: app.action.name,
          appId: app.id
        });
      } else {
        // Default action
        await post('openApp', {
          appId: app.id,
          appName: app.name
        });
      }
    } catch (error) {
      console.error('[Nova] Failed to open app:', error);
    }
  }

  function getAppStatus(app) {
    if (isLocked(app)) {
      const missing = getRequiredItems(app);
      return `Requires: ${missing.join(', ')}`;
    }
    return 'Ready to launch';
  }
</script>

<div class="apps">
  {#each apps as app (app.id)}
    {#if app}
      <div
        class="app {isLocked(app) ? 'app--locked' : ''}"
        style="--ringA: {ringColors(app.id)[0]}; --ringB: {ringColors(app.id)[1]}"
        on:click={() => openApp(app)}
        on:keydown={(e) => e.key === 'Enter' && openApp(app)}
        role="button"
        tabindex="0"
        aria-label="Open {app.name}"
      >
        <div class="app__icon">
          <img 
            src={app.icon} 
            alt={app.name}
            on:error={(e) => {
              e.target.style.opacity = '0.3';
              e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiByeD0iOCIgZmlsbD0iIzBhMTIxYSIvPgo8cGF0aCBkPSJNMjAgMTBMMjUgMjBIMTVMMjAgMTBaIiBmaWxsPSIjN2Y5N2FiIi8+CjxjaXJjbGUgY3g9IjIwIiBjeT0iMjgiIHI9IjIiIGZpbGw9IiM3Zjk3YWIiLz4KPC9zdmc+';
            }}
          />
        </div>

        <div class="app__meta">
          <div class="app__title">{app.name}</div>
          <div class="app__hint">{getAppStatus(app)}</div>
        </div>

        {#if isLocked(app)}
          <div class="ribbon">
            🔒 Locked
          </div>
        {/if}
      </div>
    {/if}
  {/each}

  {#if !apps?.length}
    <div class="empty-apps">
      <div class="empty-icon">📱</div>
      <div class="empty-text">
        No applications available<br>
        <small>Apps will appear here when configured</small>
      </div>
    </div>
  {/if}
</div>

<style>
  .empty-apps {
    grid-column: 1 / -1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: var(--spacing-2xl);
    text-align: center;
    opacity: 0.6;
  }

  .empty-apps .empty-icon {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: var(--surface);
    border: 2px dashed var(--border);
    display: grid;
    place-items: center;
    margin-bottom: var(--spacing-md);
    font-size: 24px;
    color: var(--text-muted);
  }

  .empty-apps .empty-text {
    font: 500 16px/1.4 var(--font-body);
    color: var(--text-muted);
  }

  .empty-apps small {
    font-size: 14px;
    opacity: 0.7;
  }
</style>