/* Local dialogue rotation. Each pool has its own exhaustion cycle. */
const MascotRotation = (() => {
  const pools={
    terrarium:{
      'Gentle Fern':[
        'The {mood} drawer is open. Take all the time you need.',
        'A little space for {mood}. The moss approves.',
        'There are {count} stories in this drawer. Each one belongs here.',
        'Pick a specimen whenever you’re ready. I’ll hold the lantern.',
        'Your garden has {total} stories tucked away now.',
        'The {mood} tile has a quiet corner all its own.',
        'Some feelings arrive like dew. This page is ready for them.',
        'I’ve dusted the shelves in case you want to stay a while.',
        'Even an empty drawer is a place to begin.',
        'A new note might grow into something lovely.',
        'The little labels are here to help you find your way.',
        'I’m keeping the specimen cabinet warm for you.'
      ],
      'Sassy Toad':[
        'Hovering over {mood}? I’m taking attendance.',
        'The {mood} drawer contains {count} pieces of evidence.',
        'You’ve hoarded {total} stories. I need a bigger cabinet.',
        'Choose a square. My clipboard is getting cold.',
        'That specimen has excellent taste. I labeled it myself.',
        'I alphabetized the feelings. They immediately escaped.',
        'One more folder and I’m requesting a filing assistant.',
        'The labels are crooked because a toad made them.',
        'No, the cabinet doesn’t accept bottlecaps as payment.',
        'A very respectable collection of emotional paperwork.',
        'I’m guarding the folders with my most judgmental blink.',
        'You browse, I’ll pretend this is important research.'
      ],
      'Unhinged Goblin':[
        '{mood} DETECTED! OPEN THE TINY DRAWER!',
        'THE CABINET HOLDS {total} SCROLLS OF HUMAN LORE!',
        'RELEASE THE SPECIMEN LABELS! THEY HAVE LEGS!',
        'A NEW FEELING IS HIDING IN THE MUSHROOM INDEX!',
        'WE RIDE INTO THE {mood} ARCHIVE AT DAWN!',
        'I HAVE REPLACED THE FILING CLERK WITH A SNAIL!',
        'SOMEBODY LOCK THE CABINET! THE GLITTER IS ESCAPING!',
        'BEHOLD THE EMOTIONAL TREASURE CHEST!',
        'THE FOLDERS DEMAND CEREMONIAL HATS!',
        'A HUNDRED BEETLES APPROVE THIS BROWSING SESSION!',
        'TINY SCROLLS! MIGHTY LORE! OPEN ONE!',
        'I CLAIM THE NEXT EMPTY DRAWER FOR THE GOBLINS!'
      ]
    },
    audit:{
      'Gentle Fern':[
        'Your garden has {streak} days in a row. That’s a lovely rhythm.',
        '{ratio}% of this month’s stories are {mood}. Notice what feels useful.',
        'There are {fog} unlogged days here. The fog can simply be fog.',
        'The calendar is a record of moments, and every one counts.',
        'This month’s colors have their own gentle rhythm.',
        'A quiet square leaves room for another kind of day.',
        'Your little pots are growing at their own pace.',
        'The sunset looks lovely across these pages.',
        'You can revisit any day when you feel ready.',
        'The garden remembers the effort behind each check-in.',
        'There’s no need to fill every patch of ground.',
        'Let the month unfold one small pot at a time.'
      ],
      'Sassy Toad':[
        '{ratio}% {mood}? The calendar has developed a favorite.',
        '{fog} foggy days. The dust bunnies have excellent tenure.',
        '{streak} days in a row. My clipboard is impressed.',
        'The monthly report is in. I’ve stapled it to a leaf.',
        'Your pots have more plot than my entire biography.',
        'The fog has claimed several squares. Rent is overdue.',
        'I counted the entries twice. The first count was too dramatic.',
        'A very compelling graph of feelings, according to my eyebrows.',
        'The calendar would like a word with the missing days.',
        'This garden’s statistics are officially above my pay grade.',
        'The mood ratio has been approved by three suspicious snails.',
        'I’m putting “professional calendar critic” on my résumé.'
      ],
      'Unhinged Goblin':[
        'THE GARDEN REPORT HAS {ratio}% {mood} ENERGY!',
        '{fog} FOG PATCHES! THE DUST BUNNIES ARE EXPANDING!',
        '{streak} DAYS OF LORE! SOUND THE CALENDAR GONG!',
        'THE SUNSET IS REVIEWING YOUR STATISTICS!',
        'I HAVE APPOINTED THE POTS AS MONTHLY AUDITORS!',
        'THE FOG HAS FORMED A VERY SMALL KINGDOM!',
        'THE YEAR VIEW IS A MAP TO THE PLOT TWIST!',
        'SUMMON THE GRAPH BEETLES! THEY KNOW THE NUMBERS!',
        'THE MOON HAS SUBMITTED ITS FIELD REPORT!',
        'THE CALENDAR IS GROWING A SECOND, TINIER CALENDAR!',
        'ALL POT INSPECTORS TO THE LAVENDER HORIZON!',
        'I HAVE SEEN THE CHARTS! THEY ARE GLORIOUS!'
      ]
    },
    tinker:{
      'Gentle Fern':[
        'Adjust {setting} until the room feels right for you.',
        'The workbench is yours to arrange.',
        'A quieter setting can make the garden feel softer.',
        'Your preferences are safe to explore here.',
        'I’ve polished the brass levers for you.',
        'Take your time tuning the atmosphere.',
        'Every little adjustment helps make this space yours.',
        'The dial will wait while you decide.',
        'A gentle setting is a perfectly good setting.',
        'Let the workshop reflect your own rhythm.',
        'I’ve set aside a clean page for your preferences.',
        'You can always change your mind about a toggle.'
      ],
      'Sassy Toad':[
        'Touch that brass lever one more time and I’m croaking.',
        'Adjusting {setting} again? The knob is getting dizzy.',
        'I just polished that dial, you know.',
        'The volume slider requests a lunch break.',
        'Your settings have achieved a remarkable number of settings.',
        'I’ve labeled every lever. Naturally, you found the fun one.',
        'The workshop manual is mostly pictures of me.',
        'That toggle was perfectly comfortable before you arrived.',
        'I’m keeping score on the back of this receipt.',
        'A bold engineering decision. I shall write a memo.',
        'The brass has developed an opinion about your fingers.',
        'Please consult the official frog before further tinkering.'
      ],
      'Unhinged Goblin':[
        'THE {setting} LEVER HAS ENTERED ITS DRAMATIC ERA!',
        'TWIST THE DIAL! THE COPPER DEMANDS A PERFORMANCE!',
        'THE VOLUME KNOB IS NOW A SACRED ARTIFACT!',
        'TOGGLE THE TOGGLE! CONFUSE THE INVENTOR!',
        'I HAVE REPLACED THE INSTRUCTIONS WITH A SPELL!',
        'ALL SETTINGS TO AN EXTREMELY SPECIFIC NUMBER!',
        'THE BRASS LEVERS HAVE ELECTED A SPOKESFROG!',
        'QUICK, ADJUST SOMETHING BEFORE THE GEARS NOTICE!',
        'THE WORKBENCH IS WHISPERING ITS SECRETS!',
        'I CLAIM THE SHINIEST KNOB FOR THE GOBLIN COUNCIL!',
        'THE INVENTOR’S HAT IS SPINNING AGAIN!',
        'THAT WAS A MAGNIFICENT PIECE OF TINKERING!'
      ]
    },
    poke:{
      'Gentle Fern':[
        'Boop received. My tiny dignity will recover.',
        'You found the squishy part. Well done.',
        'I’m a very patient little companion, apparently.',
        'That tickled my imaginary whiskers.',
        'A friendly poke from the other side of the glass.',
        'I shall mark that as a very small hello.',
        'My hat moved. This is a historic occasion.',
        'That was an exceptionally polite boop.',
        'The companion has been gently startled.',
        'I’m awake, I promise.',
        'A little bounce for you, fellow gardener.',
        'My tiny feet are back on the ground.'
      ],
      'Sassy Toad':[
        'Excuse you. This is premium, artisanal toad.',
        'I have been poked. My union will hear of this.',
        'Do I look like a button to you?',
        'That was my good side. Actually, they all are.',
        'I charge one bottlecap per additional boop.',
        'Congratulations, you discovered the companion’s personal space.',
        'I was in the middle of a very important blink.',
        'My lawyer is a snail, but he’s persistent.',
        'Poke the artifact next time. It enjoys the attention.',
        'My hat has filed a formal complaint.',
        'An extraordinary use of your clicking finger.',
        'I’m going to pretend that was applause.'
      ],
      'Unhinged Goblin':[
        'BOOP DETECTED! DEPLOY THE BOUNCE PROTOCOL!',
        'YOU HAVE AWAKENED THE POCKET GOBLIN!',
        'THE COMPANION HAS BEEN JIGGLED! SOUND THE GONG!',
        'AGAIN? THE LAWS OF SQUISHINESS DEMAND TRIBUTE!',
        'I HAVE BOUNCED INTO ANOTHER DIMENSION!',
        'THE HAT IS AIRBORNE! CATCH IT!',
        'A MIGHTY POKE FROM THE HUMAN REALM!',
        'THE JELLY COUNCIL APPROVES THIS VIOLENCE AGAINST DIGNITY!',
        'MY FEET HAVE DECLARED INDEPENDENCE!',
        'RELEASE THE CEREMONIAL BOOP CONFETTI!',
        'THAT POKE HAD ITS OWN THEME SONG!',
        'THE TINY GOD OF BOUNCES HAS SPOKEN!'
      ]
    }
  };
  const key='emotsii-mascot-rotation-v1';
  let state={recentQuotes:[],used:{}};
  try {const s=JSON.parse(localStorage.getItem(key));if(s&&Array.isArray(s.recentQuotes)&&s.used)state=s;}catch(e){}
  function select(pool,tone,values={},extra=[],context=''){
    const base=pools[pool]?.[tone]||pools.terrarium['Sassy Toad'];
    const list=[...new Set([...base,...extra])],group=pool+'|'+tone+'|'+context;
    let used=Array.isArray(state.used[group])?state.used[group]:[];
    let available=list.map((line,i)=>({line,id:group+'|'+i})).filter(x=>!used.includes(x.id));
    if(!available.length){used=[];available=list.map((line,i)=>({line,id:group+'|'+i}));}
    const fill=line=>line.replace(/\{(\w+)\}/g,(_,k)=>String(values[k]??'a little'));
    const recent=state.recentQuotes;
    const fresh=available.filter(x=>!recent.some(q=>q.id===x.id||q.text===fill(x.line)));
    // A small contextual pool can overlap the recent window. Finish its cycle before resetting it.
    const candidates=fresh.length?fresh:available.filter(x=>recent.at(-1)?.text!==fill(x.line));
    const options=candidates.length?candidates:available;
    const chosen=options[Math.floor(Math.random()*options.length)],text=fill(chosen.line);
    state.used[group]=[...used,chosen.id];
    state.recentQuotes=[...recent,{id:chosen.id,text}].slice(-10);
    try{localStorage.setItem(key,JSON.stringify(state));}catch(e){}
    return text;
  }
  function reset(){state={recentQuotes:[],used:{}};try{localStorage.removeItem(key);}catch(e){}}
  return {select,pools,reset};
})();
