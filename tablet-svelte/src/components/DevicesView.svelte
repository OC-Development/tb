<script>
  import { attached, inventory, attachedSet } from '../lib/stores';
  import { post } from '../lib/nui';
  import { get } from 'svelte/store';

  async function refresh(){
    const r = await post('getStash', {});
    const data = await r.json();
    attached.set(data.attached || []);
    inventory.set(data.inventory || []);
  }

  async function attachItem(name){
    if (get(attachedSet).has(name)) return;
    await post('attachItem', { name });
    await refresh();
  }
  async function detachItem(name){
    await post('detachItem', { name });
    await refresh();
  }
</script>

<div class="devices-grid">
  <div class="col">
    <div class="col-title">Attached</div>
    <div class="cards">
      {#each $attached as it (it.name)}
        <div class="card">
          <div class="meta">
            <img src={it.icon} alt="" />
            <div>
              <div class="name">{it.label || it.name}</div>
              <div class="count">x{it.count || 1}</div>
            </div>
          </div>
          <button class="act" on:click={() => detachItem(it.name)}>Detach</button>
        </div>
      {/each}
    </div>
  </div>

  <div class="col">
    <div class="col-title">Inventory</div>
    <div class="cards">
      {#each $inventory as it (it.name)}
        <div class="card">
          <div class="meta">
            <img src={it.icon} alt="" />
            <div>
              <div class="name">{it.label || it.name}</div>
              <div class="count">x{it.count || 1}</div>
            </div>
          </div>
          <button
            class="act"
            disabled={get(attachedSet).has(it.name)}
            on:click={() => attachItem(it.name)}
          >
            {get(attachedSet).has(it.name) ? 'Attached' : 'Attach'}
          </button>
        </div>
      {/each}
    </div>
  </div>
</div>
