(async () => {
  const keyText = location.hash.slice(1).split('!')[0];
  const status = document.getElementById('status');
  const retry = document.getElementById('again');
  if (!/^[A-Za-z0-9_-]{43}$/.test(keyText)) {
    status.textContent = 'Open the full link that was shared with you.';
    return;
  }
  retry.onclick = () => location.reload();
  try {
    const raw = Uint8Array.from(atob(keyText.replace(/-/g,'+').replace(/_/g,'/')), c=>c.charCodeAt(0));
    const key = await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
    const res = await fetch('./board.bin',{cache:'no-cache',referrerPolicy:'no-referrer'});
    if (!res.ok) throw Error('The board could not be downloaded.');
    const bytes = new Uint8Array(await res.arrayBuffer());
    const plain = await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(0,12)},key,bytes.subarray(12));
    const html = new TextDecoder().decode(plain);
    function openBoard(who) {
      try { localStorage.setItem('founder-road-person',who); } catch {}
      window.KZ_LINK=keyText;
      window.KZ_WHO=who;
      document.open();
      document.write(html);
      document.close();
    }
    let who;
    try { who=localStorage.getItem('founder-road-person'); } catch {}
    if (who === 'arnav' || who === 'aishwarya') return openBoard(who);
    document.getElementById('heading').textContent='Who’s using this phone?';
    status.textContent='Your name goes on the stops you pick up and the edits you save.';
    const people=document.getElementById('people');
    people.hidden=false;
    people.querySelectorAll('button').forEach(b=>b.onclick=()=>openBoard(b.dataset.who));
  } catch (error) {
    status.textContent=error.name==='OperationError'?'This board link no longer opens the board. Ask for the latest link.':'The board could not load. Check your connection and try again.';
    retry.hidden=false;
  }
})();
