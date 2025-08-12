<script>
  import './app.css';
  import { onMount } from 'svelte';

  import StatusBar from './components/StatusBar.svelte';
  import AppsGrid from './components/AppsGrid.svelte';
  import DevicesView from './components/DevicesView.svelte';

  import { onMessage, requestStash, post } from './lib/nui';
  import { playerName, playerState, apps, attached, inventory, slots } from './lib/stores';

  let view = 'home'; // 'home' | 'devices'
  let isVisible = false;

  function showDevices() {
    view = 'devices';
    refreshStash();
  }

  function showHome() {
    view = 'home';
  }

  async function closeTablet() {
    try {
      await post('close', {});
      isVisible = false;
    } catch (error) {
      console.error('Failed to close tablet:', error);
    }
  }

  async function refreshStash() {
    try {
      const data = await requestStash();
      attached.set(data?.attached || []);
      inventory.set(data?.inventory || []);
      slots.set(data?.slots ?? 6);
    } catch (error) {
      console.error('Failed to refresh stash:', error);
    }
  }

  // ======= DEV MODE =======
  function devOpen() {
    // بيانات اللاعب التجريبية
    playerName.set('Mr Orkoda');
    playerState.set({ 
      job: 'developer', 
      gang: 'dzcrew', 
      onDuty: true 
    });

    // تطبيقات تجريبية محسنة
    const demoApps = [
      {
        id: 'deliveries',
        name: 'Deliveries',
        icon: 'https://images.dz-crew.com/tablet/icons/boosting.png',
        action: { type: 'client_event', name: 'rahe-boosting:client:openTablet' },
        require: { openItems: [], unlockItems: [], jobs: [], gangs: [], minDuty: false },
        order: 1
      },
      {
        id: 'hoa',
        name: 'HOA Management',
        icon: 'https://images.dz-crew.com/tablet/icons/hoa.png',
        action: { type: 'client_event', name: 'hoa:open' },
        require: { jobs: ['realestate'] },
        order: 2
      },
      {
        id: 'crime',
        name: 'Crime Network',
        icon: 'https://images.dz-crew.com/tablet/icons/crime.png',
        action: { type: 'client_event', name: 'crime:open' },
        require: { unlockItems: ['crime_usb'] },
        order: 3
      },
      {
        id: 'racepro',
        name: 'RacePro',
        icon: 'https://images.dz-crew.com/tablet/icons/racepro.png',
        action: { type: 'client_event', name: 'racepro:open' },
        require: { openItems: ['vpn'] },
        order: 4
      },
      {
        id: 'banking',
        name: 'Banking',
        icon: 'https://images.dz-crew.com/tablet/icons/banking.png',
        action: { type: 'client_event', name: 'banking:open' },
        require: { openItems: ['banking_chip'] },
        order: 5
      },
      {
        id: 'crypto',
        name: 'Crypto Trader',
        icon: 'https://images.dz-crew.com/tablet/icons/crypto.png',
        action: { type: 'client_event', name: 'crypto:open' },
        require: { openItems: ['crypto_usb', 'vpn'] },
        order: 6
      }
    ].sort((a, b) => (a.order || 999) - (b.order || 999));
    
    apps.set(demoApps);

    // أجهزة مرفقة ومخزون تجريبي
    attached.set([
      { 
        name: 'crime_usb', 
        label: 'Crime USB', 
        count: 1, 
        icon: 'https://images.dz-crew.com/inventory/icons/crime_usb.png' 
      },
      { 
        name: 'vpn', 
        label: 'VPN Device', 
        count: 1, 
        icon: 'https://images.dz-crew.com/inventory/icons/vpn.png' 
      }
    ]);

    inventory.set([
      { 
        name: 'banking_chip', 
        label: 'Banking Chip', 
        count: 1, 
        icon: 'https://images.dz-crew.com/inventory/icons/banking_chip.png' 
      },
      { 
        name: 'crypto_usb', 
        label: 'Crypto USB', 
        count: 1, 
        icon: 'https://images.dz-crew.com/inventory/icons/crypto_usb.png' 
      },
      { 
        name: 'racing_usb', 
        label: 'Racing USB', 
        count: 1, 
        icon: 'https://images.dz-crew.com/inventory/icons/racing_usb.png' 
      },
      { 
        name: 'trojan_usb', 
        label: 'TrojanOS USB', 
        count: 1, 
        icon: 'https://images.dz-crew.com/inventory/icons/trojan_usb.png' 
      }
    ]);

    slots.set(8);
    isVisible = true;
    view = 'home';
  }
  // ======= /DEV MODE =======

  onMount(() => {
    // NUI message listener
    onMessage((data) => {
      if (!data?.type) return;

      switch (data.type) {
        case 'tablet:open':
          playerName.set(data.playerName || 'Citizen');
          playerState.set(data.player || { job: '', gang: '', onDuty: false });
          
          const appList = Array.isArray(data.apps) ? data.apps.slice() : [];
          appList.sort((a, b) => (a.order || 999) - (b.order || 999));
          apps.set(appList);
          
          view = 'home';
          isVisible = true;
          refreshStash();
          break;

        case 'tablet:close':
          isVisible = false;
          view = 'home';
          break;

        case 'tablet:setApps':
          const newAppList = Array.isArray(data.apps) ? data.apps.slice() : [];
          newAppList.sort((a, b) => (a.order || 999) - (b.order || 999));
          apps.set(newAppList);
          break;

        case 'tablet:refreshDevices':
          refreshStash();
          break;

        default:
          console.log('[Nova] Unknown message type:', data.type);
      }
    });

    // تفعيل Dev Mode في وضع التطوير
    if (import.meta.env.DEV) {
      setTimeout(() => devOpen(), 100);
    }

    // إضافة مستمع لإغلاق التابلت بمفتاح Escape
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && isVisible) {
        closeTablet();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  });
</script>

<!-- زر Dev Mode محسن -->
{#if import.meta.env.DEV}
  <button
    class="dev-button"
    on:click={devOpen}
    title="Development Mode - Load demo data"
  >
    🚀 Dev Mode
  </button>
{/if}

<!-- التابلت الرئيسي -->
{#if isVisible}
  <div class="screen" role="application" aria-label="Digital Tablet">
    <StatusBar 
      onDevices={showDevices} 
      onClose={closeTablet}
    />

    {#if view === 'home'}
      <main class="view" aria-label="Home">
        <section class="welcome">
          <div class="hello">Welcome back</div>
          <div class="player">{$playerName}</div>
        </section>

        <AppsGrid 
          apps={$apps} 
          playerName={$playerName} 
          playerState={$playerState}
        />
      </main>
    {:else if view === 'devices'}
      <main class="view" aria-label="Device Management">
        <div class="view-header">
          <button class="btn" on:click={showHome}>
            ← Back to Home
          </button>
          <h2 class="view-title">Device Management</h2>
        </div>
        
        <DevicesView />
      </main>
    {/if}
  </div>
{/if}

<style>
  .dev-button {
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10000;
    background: linear-gradient(135deg, var(--accent), var(--success));
    color: var(--bg);
    border: none;
    border-radius: var(--radius-sm);
    padding: var(--spacing-sm) var(--spacing-md);
    font: 700 12px/1 var(--font-body);
    cursor: pointer;
    box-shadow: var(--shadow-md);
    transition: all 0.2s ease;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .dev-button:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-lg), var(--glow);
    filter: brightness(1.1);
  }

  .view-header {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
    margin-bottom: var(--spacing-xl);
    padding-bottom: var(--spacing-md);
    border-bottom: 1px solid var(--border);
  }

  .view-title {
    font: 700 24px/1.2 var(--font-display);
    color: var(--text-primary);
    margin: 0;
    letter-spacing: 0.3px;
  }

  /* تحسينات الأداء */
  .screen {
    will-change: transform;
    contain: layout style paint;
  }

  /* تأثيرات الانتقال */
  .screen {
    animation: slideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translate(-50%, -50%) scale(0.9);
    }
    to {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1);
    }
  }
</style>