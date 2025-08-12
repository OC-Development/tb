// جسر FiveM NUI
export const post = (name, data = {}) =>
  fetch(`https://${GetParentResourceName()}/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

export function onMessage(fn) {
  window.addEventListener('message', (e) => fn(e.data || {}));
}

export async function requestStash() {
  const r = await post('getStash', {});
  return r.json();
}
