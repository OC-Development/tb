<script>
  import './app.css';
  import { onMount } from 'svelte';

  import StatusBar from './components/StatusBar.svelte';
  import AppsGrid from './components/AppsGrid.svelte';
  import DevicesView from './components/DevicesView.svelte';

  import { onMessage, requestStash, post } from './lib/nui';
  import { playerName, playerState, apps, attached, inventory, slots } from './lib/stores';

  let view = 'home'; // 'home' | 'devices'

  function showDevices() {
    view = 'devices';
    refreshStash();
  }
  function closeTablet() {
    post('close', {});
  }

  async function refreshStash() {
    try {
      const data = await requestStash();
      attached.set(data?.attached || []);
      inventory.set(data?.inventory || []);
      slots.set(data?.slots ?? 6);
    } catch {}
  }

  // ======= DEV MODE =======
  function devOpen() {
    // اسم اللاعب/الحالة
    playerName.set('Mr Orkoda');
    playerState.set({ job: 'developer', gang: 'dzcrew', onDuty: true });

    // تطبيقات تجريبية (أيقونات حقيقة)
    const demoApps = [
      {
        id: 'deliveries',
        name: 'Deliveries',
        icon: 'https://images.dz-crew.com/tablet/icons/boosting.png',
        action: { type:'client_event', name:'rahe-boosting:client:openTablet' },
        require: { openItems:[], unlockItems:[], jobs:[], gangs:[], minDuty:false },
        order: 1
      },
      {
        id: 'hoa',
        name: 'HOA',
        icon: 'https://images.dz-crew.com/tablet/icons/hoa.png',
        action: { type:'client_event', name:'hoa:open' },
        require: {},
        order: 2
      },
      {
        id: 'crime',
        name: 'Crime',
        icon: 'https://images.dz-crew.com/tablet/icons/crime.png',
        action: { type:'client_event', name:'crime:open' },
        require: { unlockItems:['crime_usb'] },
        order: 3
      },
      {
        id: 'racepro',
        name: 'RacePro',
        icon: 'https://images.dz-crew.com/tablet/icons/racepro.png',
        action: { type:'client_event', name:'racepro:open' },
        require: { openItems:['vpn'] },
        order: 4
      }
    ].sort((a,b)=>(a.order||999)-(b.order||999));
    apps.set(demoApps);

    // أجهزة مرفقة + مخزون (أيقونات حقيقية)
    attached.set([
      { name:'crime_usb', label:'Crime USB', count:1, icon:'https://images.dz-crew.com/inventory/icons/crime_usb.png' }
    ]);
    inventory.set([
      { name:'vpn', label:'VPN', count:1, icon:'https://images.dz-crew.com/inventory/icons/vpn.png' },
      { name:'water_bottle', label:'Water Bottle', count:2, icon:'https://images.dz-crew.com/inventory/icons/water_bottle.png' },
      { name:'racing_usb', label:'Racing USB', count:1, icon:'https://images.dz-crew.com/inventory/icons/racing_usb.png' },
      { name:'trojan_usb', label:'TrojanOS USB', count:1, icon:'https://images.dz-crew.com/inventory/icons/trojan_usb.png' }
    ]);
    slots.set(6);

    // أظهر الواجهة وانتقل للرئيسية
    const el = document.getElementById('app');
    if (el) el.classList.remove('hidden');
    view = 'home';
  }
  // ======= /DEV MODE =======

onMount(() => {
  // NUI listener
  onMessage((data) => {
    if (!data?.type) return;
    if (data.type === 'tablet:open') {
      playerName.set(data.playerName || 'Citizen');
      playerState.set(data.player || { job:'', gang:'', onDuty:false });
      const list = Array.isArray(data.apps) ? data.apps.slice() : [];
      list.sort((a,b)=>(a.order||999)-(b.order||999));
      apps.set(list);
      view = 'home';
      refreshStash();
      document.getElementById('app')?.classList.remove('hidden');
    }
    if (data.type === 'tablet:close') {
      document.getElementById('app')?.classList.add('hidden');
      view = 'home';
    }
    if (data.type === 'tablet:setApps') {
      const list = Array.isArray(data.apps) ? data.apps.slice() : [];
      list.sort((a,b)=>(a.order||999)-(b.order||999));
      apps.set(list);
    }
  });

  // ✅ أثناء التطوير افتح الـDev Mode تلقائياً
  if (import.meta.env.DEV) {
    setTimeout(() => devOpen(), 0);
  }
});

</script>

<!-- زر Dev Mode عائم -->
<button
  on:click={devOpen}
  title="Dev Mode – inject mock data"
  style="position:fixed; top:14px; right:14px; z-index:9999; background:#00D1F5; color:#061219; border:none; border-radius:10px; padding:6px 10px; font-weight:800; cursor:pointer;">
  🚀 Dev
</button>

<div id="app" class="screen hidden">
  <StatusBar onDevices={showDevices} onClose={closeTablet}></StatusBar>

  {#if view === 'home'}
    <main class="view">
      <section class="welcome">
        <div class="hello">Welcome</div>
        <div class="player">{$playerName}</div>
      </section>

      <AppsGrid apps={$apps} playerName={$playerName} playerState={$playerState}></AppsGrid>
    </main>
  {:else}
    <main class="view" aria-label="Devices">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:6px;">
        <button class="btn" on:click={() => (view = 'home')}>← Back</button>
        <h3 style="margin:0;font-size:18px;color:#cfe8ff;letter-spacing:.3px">Attached Device(s)</h3>
      </div>
      <DevicesView></DevicesView>
    </main>
  {/if}
</div>
