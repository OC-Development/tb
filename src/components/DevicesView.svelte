<script>
  import { attached, inventory, slots } from '../lib/stores';
  import { post } from '../lib/nui';
  import { onMount } from 'svelte';

  let draggedItem = null;
  let dragOverZone = null;

  async function refresh() {
    try {
      const r = await post('getStash', {});
      const data = await r.json();
      attached.set(data.attached || []);
      inventory.set(data.inventory || []);
      slots.set(data.slots || 6);
    } catch (error) {
      console.error('Failed to refresh devices:', error);
    }
  }

  async function attachItem(itemName) {
    try {
      await post('attachItem', { name: itemName });
      await refresh();
    } catch (error) {
      console.error('Failed to attach item:', error);
    }
  }

  async function detachItem(itemName) {
    try {
      await post('detachItem', { name: itemName });
      await refresh();
    } catch (error) {
      console.error('Failed to detach item:', error);
    }
  }

  // Drag and Drop handlers
  function handleDragStart(event, item, source) {
    draggedItem = { item, source };
    event.dataTransfer.effectAllowed = 'move';
    event.target.classList.add('device-chip--dragging');
  }

  function handleDragEnd(event) {
    event.target.classList.remove('device-chip--dragging');
    draggedItem = null;
    dragOverZone = null;
  }

  function handleDragOver(event, zone) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    dragOverZone = zone;
  }

  function handleDragLeave(event, zone) {
    // Only clear if we're actually leaving the zone
    if (!event.currentTarget.contains(event.relatedTarget)) {
      dragOverZone = null;
    }
  }

  async function handleDrop(event, targetZone) {
    event.preventDefault();
    dragOverZone = null;

    if (!draggedItem) return;

    const { item, source } = draggedItem;

    // Prevent dropping in the same zone
    if (source === targetZone) return;

    // Handle the transfer
    if (targetZone === 'attached' && source === 'inventory') {
      await attachItem(item.name);
    } else if (targetZone === 'inventory' && source === 'attached') {
      await detachItem(item.name);
    }

    draggedItem = null;
  }

  onMount(() => {
    refresh();
  });
</script>

<div class="devices-container">
  <!-- Attached Devices Zone -->
  <div 
    class="device-zone {dragOverZone === 'attached' ? 'device-zone--dragover' : ''}"
    on:dragover={(e) => handleDragOver(e, 'attached')}
    on:dragleave={(e) => handleDragLeave(e, 'attached')}
    on:drop={(e) => handleDrop(e, 'attached')}
  >
    <div class="zone-header">
      <div class="zone-icon">🔗</div>
      <div class="zone-title">Attached Chips</div>
      <div class="zone-count">{$attached.length}/{$slots}</div>
    </div>

    <div class="device-grid">
      {#each $attached as item (item.name)}
        <div 
          class="device-chip"
          draggable="true"
          on:dragstart={(e) => handleDragStart(e, item, 'attached')}
          on:dragend={handleDragEnd}
        >
          <div class="chip-icon">
            <img 
              src={item.icon} 
              alt={item.label || item.name}
              on:error={(e) => e.target.style.opacity = '0.3'}
            />
          </div>
          <div class="chip-info">
            <div class="chip-name">{item.label || item.name}</div>
            <div class="chip-count">×{item.count || 1}</div>
          </div>
        </div>
      {/each}

      {#if $attached.length === 0}
        <div class="empty-zone">
          <div class="empty-icon">📱</div>
          <div class="empty-text">
            Drag chips here to attach them<br>
            <small>Attached chips unlock apps</small>
          </div>
        </div>
      {/if}
    </div>
  </div>

  <!-- Inventory Zone -->
  <div 
    class="device-zone {dragOverZone === 'inventory' ? 'device-zone--dragover' : ''}"
    on:dragover={(e) => handleDragOver(e, 'inventory')}
    on:dragleave={(e) => handleDragLeave(e, 'inventory')}
    on:drop={(e) => handleDrop(e, 'inventory')}
  >
    <div class="zone-header">
      <div class="zone-icon">📦</div>
      <div class="zone-title">Inventory</div>
      <div class="zone-count">{$inventory.length}</div>
    </div>

    <div class="device-grid">
      {#each $inventory as item (item.name)}
        <div 
          class="device-chip"
          draggable="true"
          on:dragstart={(e) => handleDragStart(e, item, 'inventory')}
          on:dragend={handleDragEnd}
        >
          <div class="chip-icon">
            <img 
              src={item.icon} 
              alt={item.label || item.name}
              on:error={(e) => e.target.style.opacity = '0.3'}
            />
          </div>
          <div class="chip-info">
            <div class="chip-name">{item.label || item.name}</div>
            <div class="chip-count">×{item.count || 1}</div>
          </div>
        </div>
      {/each}

      {#if $inventory.length === 0}
        <div class="empty-zone">
          <div class="empty-icon">📋</div>
          <div class="empty-text">
            No items in inventory<br>
            <small>Items will appear here</small>
          </div>
        </div>
      {/if}
    </div>
  </div>
</div>

<style>
  /* Additional component-specific styles */
  .device-zone {
    min-height: 400px;
  }
  
  .device-grid {
    max-height: calc(100% - 80px);
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--border) transparent;
  }
  
  .device-grid::-webkit-scrollbar {
    width: 6px;
  }
  
  .device-grid::-webkit-scrollbar-track {
    background: transparent;
  }
  
  .device-grid::-webkit-scrollbar-thumb {
    background: var(--border);
    border-radius: 3px;
  }
  
  .device-grid::-webkit-scrollbar-thumb:hover {
    background: var(--border-hover);
  }
</style>