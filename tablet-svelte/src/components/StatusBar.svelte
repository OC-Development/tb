<script>
  export let onDevices = () => {};
  export let onClose = () => {};
  let now = new Date();
  const tick = () => (now = new Date());
  const t = setInterval(tick, 1000);
  import { onDestroy } from 'svelte';
  onDestroy(()=>clearInterval(t));

  const time = () => now.toLocaleTimeString([], { hour:'2-digit', minute:'2-digit'});
</script>

<div class="statusbar">
  <div class="time">{time()}</div>
  <div style="display:flex;gap:8px">
    <button class="pill" on:click={onDevices}>Devices</button>
    <button class="pill pill--ghost" aria-label="Close" on:click={onClose}>×</button>
  </div>
</div>
