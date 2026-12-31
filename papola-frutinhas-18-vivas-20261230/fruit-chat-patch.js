/*
 * Papola fruit-girls chat add-on.
 * Apply only after the approved V4 patch and the existing 11-sapinhos chat add-on.
 * Usage: html = applyPapolaFruitChatPatch(html, FRUIT_URLS);
 */
(function (root, factory) {
  const patch = factory();
  if (typeof module === 'object' && module.exports) module.exports = patch;
  root.applyPapolaFruitChatPatch = patch;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function decodeAttr(value) {
    return value.replace(/&(?:lt|gt|quot|amp|apos|#39|#x27);/gi, token => {
      const map = {
        '&lt;': '<', '&gt;': '>', '&quot;': '"', '&amp;': '&',
        '&apos;': "'", '&#39;': "'", '&#x27;': "'"
      };
      return map[token.toLowerCase()] ?? token;
    });
  }

  function encodeAttr(value) {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  return function applyPapolaFruitChatPatch(html, FRUIT_URLS) {
    if (typeof html !== 'string' || !html) throw new TypeError('Expected the approved Papola HTML string.');
    if (!Array.isArray(FRUIT_URLS) || FRUIT_URLS.length !== 18) {
      throw new Error('FRUIT_URLS must contain exactly 18 validated WebP data URLs, indexed 0–17.');
    }
    const prefix = 'data:image/webp;base64,';
    const base64Pattern = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
    const checkedURLs = FRUIT_URLS.map((value, index) => {
      if (typeof value !== 'string' || !value.startsWith(prefix)) {
        throw new Error('FRUIT_URLS[' + index + '] must be a base64 WebP data URL.');
      }
      const payload = value.slice(prefix.length);
      if (!payload || payload.length % 4 !== 0 || !base64Pattern.test(payload)) {
        throw new Error('FRUIT_URLS[' + index + '] has invalid canonical base64.');
      }
      let binary;
      try { binary = atob(payload); } catch (_) {
        throw new Error('FRUIT_URLS[' + index + '] has undecodable base64.');
      }
      if (btoa(binary) !== payload) {
        throw new Error('FRUIT_URLS[' + index + '] is not canonical base64.');
      }
      if (binary.length < 12 || binary.slice(0, 4) !== 'RIFF' || binary.slice(8, 12) !== 'WEBP') {
        throw new Error('FRUIT_URLS[' + index + '] is not a RIFF/WebP image.');
      }
      const riffSize = binary.charCodeAt(4) + binary.charCodeAt(5) * 256
        + binary.charCodeAt(6) * 65536 + binary.charCodeAt(7) * 16777216;
      if (riffSize !== binary.length - 8) {
        throw new Error('FRUIT_URLS[' + index + '] has an invalid WebP RIFF size.');
      }
      return value;
    });

    const attrMatches = [...html.matchAll(/\bsrcdoc="([\s\S]*?)"/gi)];
    if (attrMatches.length !== 1) throw new Error('Expected exactly one Papola chat iframe srcdoc.');
    const match = attrMatches[0];
    let chat = decodeAttr(match[1]);

    const required = [
      'id="stickers"', 'id="sticker-grid"', 'id="collection-food"',
      'id="collection-rabbits"', 'id="collection-girls"', 'papola-frogs-only-addition',
      'collection-frogs', 'frogImages.forEach'
    ];
    const missing = required.filter(token => !chat.includes(token));
    if (missing.length) throw new Error('Expected V4 + existing sapinhos chat; missing: ' + missing.join(', '));
    if (chat.includes('papola-fruit-chat-only-addon') || chat.includes('id="collection-fruits"')) {
      throw new Error('Fruit chat collection already exists; refusing to duplicate it.');
    }
    if ((chat.match(/<\/body>/gi) || []).length !== 1) throw new Error('Expected one closing chat body tag.');

    const urlsJson = JSON.stringify(checkedURLs);
    const addition = `<script id="papola-fruit-chat-only-addon">
(()=>{
  'use strict';
  const doc=document;
  const vividStyle=doc.createElement('style');
  vividStyle.id='papola-fruit-vivid-style';
  vividStyle.textContent='#collection-fruits img, .sticker-thumb[data-collection="fruits"] img, .sticker-bubble img.fruit-sticker-image { filter: saturate(1.70) contrast(1.16) brightness(1.05) !important; opacity: 1 !important; } #collection-fruits img { width: 42px !important; height: 42px !important; object-fit: contain; } .sticker-thumb[data-collection="fruits"] img { width: 58px !important; height: 58px !important; max-width: 100%; object-fit: contain; } .sticker-bubble img.fruit-sticker-image { width: min(150px,42vw) !important; max-height: 150px !important; }';
  doc.head.appendChild(vividStyle);
  const dialog=doc.getElementById('stickers');
  const grid=doc.getElementById('sticker-grid');
  const nav=dialog&&dialog.querySelector('.sticker-collections');
  const messages=doc.getElementById('messages');
  const input=doc.getElementById('input');
  const reset=doc.getElementById('reset');
  const open=doc.getElementById('open-stickers');
  const frogs=doc.getElementById('collection-frogs');
  const baseTabs=['collection-food','collection-rabbits','collection-girls'];
  if(!dialog||!grid||!nav||!messages||!input||!reset||!open||!frogs||baseTabs.some(id=>!doc.getElementById(id))) throw Error('Papola chat coleções base/sapinhos incompletas; frutas não foram anexadas.');
  if(nav.querySelector('#collection-fruits')) throw Error('A aba Frutas já existe; evitando duplicação.');
  if(grid.querySelectorAll('.sticker-thumb[data-collection="frogs"]').length!==11) throw Error('Coleção dos 11 sapinhos não está pronta; frutas não foram anexadas.');
  window.FRUIT_URLS=Object.freeze(${urlsJson});
  const tab=doc.createElement('button');
  tab.className='sticker-collection'; tab.id='collection-fruits'; tab.type='button';
  tab.setAttribute('role','tab'); tab.setAttribute('aria-selected','false');
  tab.setAttribute('aria-controls','sticker-grid'); tab.setAttribute('aria-label','Coleção Meninas-fruta, 18 figurinhas');
  tab.dataset.fruitCollection='fruits';
  const icon=doc.createElement('img'); icon.src=window.FRUIT_URLS[0]; icon.alt='';
  const label=doc.createElement('span'); label.textContent='Frutas · 18'; tab.append(icon,label);
  nav.appendChild(tab);

  const sent=[];
  window.FRUIT_URLS.forEach((src,index)=>{
    const number=String(index+1).padStart(2,'0');
    const button=doc.createElement('button');
    button.type='button'; button.className='sticker-thumb'; button.dataset.collection='fruits';
    button.dataset.sticker='fruit-'+number; button.hidden=true;
    button.setAttribute('aria-label','Enviar menina-fruta '+number);
    const image=doc.createElement('img'); image.src=src; image.alt='Menina-fruta animada '+number; image.draggable=false;
    button.appendChild(image);
    button.addEventListener('click',()=>{
      const bubble=doc.createElement('div'); bubble.className='bubble mine sticker-bubble';
      const sentImage=doc.createElement('img'); sentImage.className='fruit-sticker-image'; sentImage.src=src; sentImage.alt='Menina-fruta enviada na conversa de teste'; sentImage.draggable=false;
      const stamp=doc.createElement('span'); stamp.className='time'; stamp.textContent='Teste · não enviado';
      bubble.append(sentImage,stamp); messages.appendChild(bubble); sent.push(bubble);
      messages.scrollTop=messages.scrollHeight; dialog.close(); input.focus();
    });
    grid.appendChild(button);
  });

  function selectCollection(name){
    grid.querySelectorAll('.sticker-thumb').forEach(button=>{button.hidden=button.dataset.collection!==name;});
    nav.querySelectorAll('.sticker-collection').forEach(button=>{
      const key=button===tab?'fruits':button.id.replace(/^collection-/,'');
      button.setAttribute('aria-selected',String(key===name));
    });
    const empty=doc.getElementById('sticker-empty');
    if(empty) empty.hidden=Boolean(name);
    grid.setAttribute('aria-label',name==='fruits'?'Figurinhas de meninas-fruta animadas':name==='frogs'?'Figurinhas de sapinhos':name==='girls'?'Figurinhas de meninas animadas':name==='rabbits'?'Figurinhas de coelho':name==='food'?'Figurinhas de comida':'Escolha uma coleção');
    grid.scrollTop=0;
  }
  nav.addEventListener('click',event=>{
    const selected=event.target.closest('.sticker-collection');
    if(selected&&nav.contains(selected)) selectCollection(selected===tab?'fruits':selected.id.replace(/^collection-/,''));
  });
  open.addEventListener('click',()=>selectCollection(null));
  reset.addEventListener('click',()=>{sent.forEach(bubble=>bubble.remove());sent.length=0;});
})();
</script>`;

    chat = chat.replace('</body>', addition + '</body>');
    const updatedAttr = encodeAttr(chat);
    return html.slice(0, match.index) + 'srcdoc="' + updatedAttr + '"' + html.slice(match.index + match[0].length);
  };
});
