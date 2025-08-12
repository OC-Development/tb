<script>
  import { attached, inventory, slots } from '../lib/stores';
  import { post } from '../lib/nui';
  import { onMount } from 'svelte';

  let draggedItem = null;
  let dragOverSlot = null;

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
    event.target.classList.add('chip--dragging');
  }

  function handleDragEnd(event) {
    event.target.classList.remove('chip--dragging');
    draggedItem = null;
    dragOverSlot = null;
  }

  function handleSlotDragOver(event, slotIndex, zone) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    dragOverSlot = { zone, index: slotIndex };
  }

  function handleSlotDragLeave(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      dragOverSlot = null;
    }
  }

  async function handleSlotDrop(event, slotIndex, targetZone) {
    event.preventDefault();
    dragOverSlot = null;

    if (!draggedItem) return;

    const { item, source } = draggedItem;

    // Handle the transfer
    if (targetZone === 'attached' && source === 'inventory') {
      await attachItem(item.name);
    } else if (targetZone === 'inventory' && source === 'attached') {
      await detachItem(item.name);
    }

    draggedItem = null;
  }

  // Create slots arrays
  $: attachedSlots = Array.from({ length: $slots }, (_, i) => $attached[i] || null);
  $: inventorySlots = Array.from({ length: Math.max(12, $inventory.length) }, (_, i) => $inventory[i] || null);

  onMount(() => {
    refresh();
  });
</script>

<div class="devices-container">
  <!-- Attached Chips Zone -->
  <div class="device-zone">
    <div class="zone-header">
      <div class="zone-title">Attached Chips</div>
      <div class="zone-count">{$attached.length}/{$slots}</div>
    </div>

    <div class="slots-grid">
      {#each attachedSlots as item, index}
        <div 
          class="slot {item ? 'slot--filled' : ''} {dragOverSlot?.zone === 'attached' && dragOverSlot?.index === index ? 'slot--dragover' : ''}"
          on:dragover={(e) => handleSlotDragOver(e, index, 'attached')}
          on:dragleave={handleSlotDragLeave}
          on:drop={(e) => handleSlotDrop(e, index, 'attached')}
        >
          {#if item}
            <div 
              class="chip"
              draggable="true"
              on:dragstart={(e) => handleDragStart(e, item, 'attached')}
              on:dragend={handleDragEnd}
            >
              <img 
                src={item.icon} 
                alt={item.label || item.name}
                on:error={(e) => e.target.style.opacity = '0.3'}
              />
            </div>
          {:else}
            <div class="slot-placeholder">+</div>
          {/if}
        </div>
      {/each}
    </div>
  </div>

  <!-- Inventory Zone -->
  <div class="device-zone">
    <div class="zone-header">
      <div class="zone-title">Inventory</div>
      <div class="zone-count">{$inventory.length}</div>
    </div>

    <div class="slots-grid">
      {#each inventorySlots as item, index}
        <div 
          class="slot {item ? 'slot--filled' : ''} {dragOverSlot?.zone === 'inventory' && dragOverSlot?.index === index ? 'slot--dragover' : ''}"
          on:dragover={(e) => handleSlotDragOver(e, index, 'inventory')}
          on:dragleave={handleSlotDragLeave}
          on:drop={(e) => handleSlotDrop(e, index, 'inventory')}
        >
          {#if item}
            <div 
              class="chip"
              draggable="true"
              on:dragstart={(e) => handleDragStart(e, item, 'inventory')}
              on:dragend={handleDragEnd}
            >
              <img 
                src={item.icon} 
                alt={item.label || item.name}
                on:error={(e) => e.target.style.opacity = '0.3'}
              />
            </div>
          {:else}
            <div class="slot-placeholder">□</div>
          {/if}
        </div>
      {/each}
    </div>
  </div>
</div>