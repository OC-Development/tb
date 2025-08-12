<script>
  import { attached } from '../lib/stores';
  export let apps = [];
  export let playerName = '';
  export let playerState = {};

  // أسماء الأجهزة المثبتة
  $: attachedNames = new Set(($attached || []).map(i => i.name));

  function isLocked(app){
    const req = (app?.require?.openItems || app?.require?.items || []);
    if (!Array.isArray(req) || !req.length) return false;
    return req.some(n => !attachedNames.has(n));
  }

  // توليد لونين حلقيين من نص id (hash خفيف)
  function ringColors(id='app'){
    let h = 0; for (let i=0;i<id.length;i++) h = (h*31 + id.charCodeAt(i)) >>> 0;
    const a = (h % 360);
    const b = (a + 60) % 360;
    return [`hsl(${a} 90% 55%)`, `hsl(${b} 90% 55%)`];
  }

  function openApp(app){
    if (isLocked(app)) return;
    console.log('[Nova] open app:', app.id);
    // هنا ترسل NUI لو حبيت
    // fetch(`https://${GetParentResourceName()}/openApp`, {...})
  }
</script>

<div class="apps">
  {#each apps as app}
    {#if app}
      {#key app.id}
      <div
        class="app {isLocked(app) ? 'app--locked' : ''}"
        style="--ringA:{ringColors(app.id)[0]}; --ringB:{ringColors(app.id)[1]}"
        on:click={() => openApp(app)}
      >
        <div class="app__icon">
          <img src={app.icon} alt={app.name} on:error={(e)=>e.target.style.opacity=.25}/>
        </div>

        <div class="app__meta">
          <div class="app__title">{app.name}</div>
          <div class="app__hint">
            {#if isLocked(app)}
              Requires device attached
            {:else}
              Ready
            {/if}
          </div>
        </div>

        {#if isLocked(app)}
          <div class="ribbon">🔒 Locked</div>
        {/if}
      </div>
      {/key}
    {/if}
  {/each}

  {#if !apps?.length}
    <div style="opacity:.65">No apps configured.</div>
  {/if}
</div>
