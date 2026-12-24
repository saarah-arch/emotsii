/* Fantasy objects for story packets. The illustration never repeats the parent mood art. */
const ArtifactArt = (() => {
  const headers=[
    ['The Crowned Cabinet','Solar Evidence','The Protagonist Files','Royal Declarations'],
    ['Bottled Shenanigans','Raccoon Receipts','Zoomie Dispatches','The Happy Hoard'],
    ['Evidence of Today’s Chaos','Mushroom Mischief','The Glitter Incident','Unlicensed Fun'],
    ['The Productivity Vines','The Overgrown Inbox','Fieldwork Receipts','The Focus Fortress'],
    ['The Delulu Vault','Fairy-Ring Letters','Holographic Hopes','Sparkle Specimens'],
    ['Sunlit Keepsakes','The Cozy Collection','Warm Patches','Catnap Correspondence'],
    ['The Fern Rest Stop','Droplet Diaries','Softly Drooping Notes','The Nap Nursery'],
    ['Pebble Records','The Quiet Cabinet','Neutral Ground','Stone-Cold Archives'],
    ['The Goblin Hoard','Bottlecap Receipts','Twig Treasury','The Nest Inventory'],
    ['Foggy Files','The Empty Scroll Stack','Condensation Notes','The Brain Mist'],
    ['Snail Mail','Pending Specimens','The Loading Lounge','Unresolved Twigs'],
    ['The Cryptid Archive','Sightings & Secrets','The Hidden Clearing','Mysterious Footprints'],
    ['Espresso Evidence','Firefly Dispatches','The Jitter Jar','Caffeine Correspondence'],
    ['The Noodle Files','Wiggly Worries','Mist Letters','Existential Vellum'],
    ['Rain-Soaked Notes','The Soggy Ledger','Cloud Correspondence','Puddle Keepsakes'],
    ['Victorian Ghost Post','The Fog Cabinet','Antique Remnants','Swamp Memories'],
    ['Ash & Ember','The Cozy Inferno','Compost Receipts','Magma Correspondence'],
    ['The Drama Files','Thunder Receipts','Theatrical Scrolls','Storm Warnings'],
    ['The Swamp Cabinet','Bog Correspondence','Grumpy Field Notes','Mud-Stained Records'],
    ['The Last Clover','Low-Power Letters','Wilted Keepsakes','The Battery Drawer']
  ];
  const palettes=[
    ['#ffe08b','#ee668f','#8649c7'],['#7df9e7','#32a5f2','#6650bf'],
    ['#ffc487','#e75470','#893c99'],['#c7a9ff','#8a78e5','#465fc1'],
    ['#e9f484','#48c6ad','#207b94'],['#ffb3db','#bc75e8','#684aaa'],
    ['#f5bb68','#c87355','#754f86'],['#a7dcff','#6a9be5','#6b51ac']
  ];
  let lastHeaders=[];
  function header(m){
    const choices=headers[m].filter(h=>h!==lastHeaders[m]);
    const h=choices[Math.floor(Math.random()*choices.length)];
    lastHeaders[m]=h;return h;
  }
  function hash(id){let h=2166136261;for(const c of String(id))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h;}
  function render(id,index=0){
    const h=hash(id),kind=index%10,p=palettes[h%palettes.length],key='a'+h+'_'+index;
    const stroke='#342641',fill=`url(#${key})`;
    const shapes=[
      `<g transform="rotate(-7 60 45)"><path d="M17 29 59 12 103 29 103 70 17 70Z" fill="${fill}"/><path d="m17 29 42 26 44-26M17 70l32-24m54 24L70 46" fill="none"/><circle cx="60" cy="52" r="10" fill="${p[2]}"/><path d="m56 52 4-5 4 5-4 5Z" fill="${p[0]}"/></g>`,
      `<g transform="rotate(12 60 45)"><path d="M49 18h22v15q16 7 16 17v21q-27 12-54 0V50q0-10 16-17Z" fill="#e7f9ff" fill-opacity=".55"/><path d="M35 51q25-10 50 0v19q-25 10-50 0Z" fill="${fill}"/><path d="M48 10h24l-3 15H51Z" fill="#ae775d"/><path d="M41 43v19" stroke="#fff" stroke-width="3" opacity=".7"/><circle cx="65" cy="57" r="3" fill="${p[0]}"/></g>`,
      `<g><path d="m16 59 22-31 23 14 25-20 18 38-40 17Z" fill="${fill}"/><path d="m16 59 46 4 42-3-43-18-23-14 24 35 24-41-25 20" fill="none"/><circle cx="53" cy="39" r="2" fill="${stroke}"/><circle cx="69" cy="38" r="2" fill="${stroke}"/></g>`,
      `<g transform="rotate(-10 60 45)"><path d="M33 12 83 15 88 75 29 73Z" fill="${fill}"/><path d="m31 22 53 3m-52 39 54 3" fill="none" stroke-dasharray="3 3"/><path d="M49 51q-13-21 9-23 14 11-9 23Z" fill="${p[0]}"/><path d="m47 54 14-22" fill="none"/></g>`,
      `<g transform="rotate(13 60 45)"><path d="m41 11 30 0 16 17-5 46-49-5-5-40Z" fill="${fill}"/><circle cx="58" cy="22" r="5" fill="#31243b"/><path d="M58 19q-14-18-21-9" fill="none" stroke="#a17256" stroke-width="3"/><path d="m41 40 30 2m-31 8 28 2m-27 8 19 1" stroke="${p[2]}"/></g>`,
      `<g transform="rotate(-15 60 45)"><path d="m42 8 35 3-4 69-36-4Z" fill="${fill}"/><path d="M56 68q-5-24 7-45" fill="none" stroke="#62516a"/><g fill="${p[0]}"><ellipse cx="61" cy="27" rx="5" ry="10"/><ellipse cx="61" cy="27" rx="5" ry="10" transform="rotate(60 61 27)"/><ellipse cx="61" cy="27" rx="5" ry="10" transform="rotate(120 61 27)"/></g><circle cx="61" cy="27" r="3" fill="#bc795a"/></g>`,
      `<g><path d="M47 21q13-20 26 0" fill="none" stroke-width="3"/><path d="M39 27h43l-5 42-33 0Z" fill="${fill}"/><path d="m35 27 25-13 26 13Zm8 43h36v6H43Z" fill="${p[2]}"/><path d="m61 35-8 18 9-4 5 9 3-20Z" fill="${p[0]}"/></g>`,
      `<g transform="rotate(-8 60 45)"><path d="M28 24q-5-12 10-12h48q-10 6-7 16v37q1 10 9 10H35q-10 0-10-11Z" fill="${fill}"/><path d="M28 24h50M35 75q-8-9 2-15h48M39 35h29m-29 9h31m-31 9h21" fill="none"/></g>`,
      `<g><circle cx="60" cy="45" r="30" fill="${fill}"/><circle cx="60" cy="45" r="23" fill="none"/><path d="m67 25-4 24-17 16 5-24Z" fill="${p[0]}"/><circle cx="60" cy="45" r="3" fill="${p[2]}"/><path d="M54 13q6-10 12 0" fill="none"/></g>`,
      `<g><path d="M24 62Q16 35 39 23q9-18 22-4 18-10 26 8 18 11 9 35L60 77Z" fill="${fill}"/><path d="m60 75-21-52m21 52 1-56m-1 56 27-48m-27 48-36-13m36 13 36-13" fill="none"/></g>`
    ];
    return `<svg viewBox="0 0 120 90" aria-hidden="true"><defs><linearGradient id="${key}" x2="1" y2="1"><stop stop-color="${p[0]}"/><stop offset=".5" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/></linearGradient></defs><g stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${shapes[kind]}</g></svg>`;
  }
  function companion(kind='Toad'){
    const body=kind==='Pebble'
      ? '<path d="M12 59q3-33 34-40 31-8 46 18 15 26-4 34-36 14-72 0Z" fill="url(#petBody)"/><path d="M20 40q20-23 48-18" fill="none" stroke="#d7b9ff" stroke-width="3"/><path d="M37 49q5 4 10 0m18 0q5 4 10 0m-29 12q10 5 19 0" fill="none"/>'
      :kind==='Ghost'
      ? '<path d="M24 68q7-12 7-32 2-25 25-27 26 2 29 28 0 23 12 34-14 7-24-3-11 13-24 0-12 10-25 0Z" fill="url(#petBody)"/><ellipse cx="47" cy="37" rx="4" ry="7" fill="#362549"/><ellipse cx="68" cy="37" rx="4" ry="7" fill="#362549"/><path d="M49 53q10 8 18-1" fill="none"/>'
      : '<ellipse cx="57" cy="54" rx="36" ry="23" fill="url(#petBody)"/><circle cx="36" cy="31" r="12" fill="url(#petBody)"/><circle cx="76" cy="31" r="12" fill="url(#petBody)"/><circle cx="36" cy="30" r="4" fill="#34243e"/><circle cx="76" cy="30" r="4" fill="#34243e"/><path d="M32 54q23 15 49-1" fill="none"/><ellipse cx="29" cy="72" rx="15" ry="6" fill="#d18fcd"/><ellipse cx="83" cy="72" rx="15" ry="6" fill="#d18fcd"/><g fill="#f9a3bd" stroke="none"><ellipse cx="30" cy="47" rx="6" ry="3"/><ellipse cx="81" cy="47" rx="6" ry="3"/></g>';
    return `<svg viewBox="0 0 110 85" aria-hidden="true"><defs><linearGradient id="petBody" x2="1" y2="1"><stop stop-color="#85f5dd"/><stop offset=".5" stop-color="#80a5f5"/><stop offset="1" stop-color="#e478c2"/></linearGradient></defs><g stroke="#392645" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  }
  return {header,render,companion};
})();
