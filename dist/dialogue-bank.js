/* Local, deterministic mascot dialogue. No network requests. */
const DialogueBank = (() => {
  const lines = {
    gloomy: {
      'Gentle Fern': [
        'Even moss takes its time growing in the shade. Rest up today.',
        'I brought you a metaphorical cup of pond-water tea. Deep breaths.',
        "Rainclouds don’t last forever, even in this swamp. Be gentle with yourself.",
        "You’re at {count} days of {mood}. Permission to just exist like a wet rock today.",
        'The ferns are drooping with you today, and that’s completely okay.'
      ],
      'Sassy Toad': [
        "{count} days of {mood}? The raincloud has clearly signed a lease.",
        'Should I summon the tiny woodland snack cart?',
        'At this rate, we’re going to need a bigger raincloud for your pot.',
        'Day {count} of {mood}. The bog recommends water and a comfortable blanket.',
        'I’m a literal amphibian and even I recognize a long soak.'
      ],
      'Unhinged Goblin': [
        'THE CLOUDS HAVE UNIONIZED! Fetch the emergency blanket moss!',
        'Day {count} of {mood}?! Activate the ceremonial pillow fortress!',
        'I have assembled a council of extremely supportive mushrooms!',
        'Your brain battery requested a moss patch. The moss patch accepts.',
        'Another {mood} day! We shall scream softly into a jar of ferns!'
      ]
    },
    energetic: {
      'Gentle Fern': [
        'Look at those fireflies! So glad your garden is blooming today.',
        'Soak up every bit of this sunbeam energy. You earned it.',
        'Your terrarium is practically glowing right now. Love to see it.',
        'Main character energy suits you. Keep shining, little sprout.',
        'The whole forest is celebrating your {mood} streak!'
      ],
      'Sassy Toad': [
        'Who are you and what have you done with the person from last week?',
        "Careful with all that {mood} energy. The fireflies need a minute.",
        '{count} days of {mood}? Somebody tell the sun it has competition.',
        'Slow down, you’re making the fireflies dizzy.',
        'Look at you thriving. Don’t let it go to your head, your crown is already crooked.'
      ],
      'Unhinged Goblin': [
        'ZOOMIES ACTIVATED! THE FLOWERPOTS HAVE BEEN WARNED!',
        'WE ARE UNSTOPPABLE! THE RACCOONS HAVE TAKEN OVER THE CANOPY!',
        'Too much {mood}! Only bugs can hear the sparkle frequency now!',
        'CHUG THE SPARKLES! WE RIDE AT DAWN!',
        'Alert the forest council: {mood} for {count} straight days!'
      ]
    },
    steady: {
      'Gentle Fern': [
        'A quiet patch of garden is still a garden.',
        'There’s room for {mood} here. I saved you a little space.',
        'Some days are smooth stones. They count too.',
        'I pressed this leaf between the pages for you.',
        'One small check-in, one more root in the soil.'
      ],
      'Sassy Toad': [
        'A fine specimen. I’ve entered it into the record in my best mud ink.',
        '{mood}, you say? I shall notify the committee of pebbles.',
        'Nothing to report except that I am still extraordinarily handsome.',
        'Another entry. My clipboard is a leaf, in case you were wondering.',
        'The garden has reviewed your paperwork. It’s mostly moss.'
      ],
      'Unhinged Goblin': [
        'BEHOLD! A NEW FIELD NOTE FOR THE MUSHROOM ARCHIVES!',
        'The pebble parliament recognizes {mood} as official swamp business!',
        'STAMP THE SCROLL! RELEASE THE TINY ARCHIVIST!',
        'I have filed this feeling under GLOWY AND IMPORTANT!',
        'A STORY APPEARS! Someone fetch my ceremonial twig!'
      ]
    },
    morning: {
      'Gentle Fern': [
        'Good morning. The dew has made a fresh page for you.',
        'A little sunrise and a little check-in. Lovely.',
        'The early frogs are practicing their quiet voices.',
        'Take the morning one soft leaf at a time.',
        'Your first story of the day is in safe company.'
      ],
      'Sassy Toad': [
        'Morning already? The worms have been networking for hours.',
        'Ah, a dawn check-in. Even my hat is still asleep.',
        'The sun clocked in. You clocked in. I expect a biscuit soon.',
        'Good morning, human. Your dew inspection is overdue.',
        'Early bird energy. Please leave the actual worms alone.'
      ],
      'Unhinged Goblin': [
        'DAWN HAS SPAWNED! RELEASE THE MORNING FROGS!',
        'THE SUN IS UP! QUICK, POLISH THE ACORNS!',
        'Rise and shine, the dew council demands a report!',
        'MORNING CHIMES! THE MUSHROOMS HAVE FORMED A BAND!',
        'A NEW DAY! I CLAIM THE FIRST TWIG!'
      ]
    },
    afternoon: {
      'Gentle Fern': [
        'A little afternoon pause beneath the leaves.',
        'The sun is warming the pots. Take a moment here.',
        'Midday is a fine time to unfurl a thought.',
        'Here’s a shady spot for your afternoon story.',
        'Let the garden hold this moment for you.'
      ],
      'Sassy Toad': [
        'Afternoon check-in. Excellent timing for a pond-side break.',
        'The sun is overhead and my to-do list is a single leaf.',
        'A midday memo! I’ll alert the office snails.',
        'Time for tea. Please ignore the tadpole in the cup.',
        'The afternoon committee approves this interruption.'
      ],
      'Unhinged Goblin': [
        'MIDDAY MUSHROOM MEETING! ATTENDANCE IS MANDATORY!',
        'THE SUN IS AT MAXIMUM CRUNCH! FIND A LEAF!',
        'Afternoon dispatch: the beetles have stolen the agenda!',
        'SOMEBODY SOUND THE ACORN GONG!',
        'A STORY AT HIGH NOON! THE POND DEMANDS A PARADE!'
      ]
    },
    evening: {
      'Gentle Fern': [
        'The evening fireflies are lighting your page.',
        'Settle into the soft part of the day.',
        'A warm lantern and a quiet story. You’re welcome here.',
        'The garden is folding its leaves for the night.',
        'Let this evening check-in be a gentle exhale.'
      ],
      'Sassy Toad': [
        'Evening already? My official pond hours are nearly over.',
        'The fireflies are on duty. I’m supervising, obviously.',
        'A twilight memo. Very fancy, very mysterious.',
        'I’ve dimmed the lantern for dramatic effect.',
        'Evening report received. The toad remains impeccably dressed.'
      ],
      'Unhinged Goblin': [
        'TWILIGHT PROTOCOL! LIGHT THE TINY LANTERNS!',
        'THE FIREFLIES HAVE TAKEN OVER THE LIGHTING BUDGET!',
        'Evening council, assemble beneath the enormous hat!',
        'THE SUN HAS LEFT THE CHAT! RELEASE THE MOON MOTHS!',
        'DUSK HAS ARRIVED WITH A VERY IMPORTANT STAMP!'
      ]
    },
    lateNight: {
      'Gentle Fern': [
        'The moon is high and the frogs are asleep. Don’t forget to rest your eyes soon.',
        'Quiet night in the terrarium. Thanks for checking in.',
        'Tucking your note under the moss so your brain can rest tonight.',
        'The stars can keep watch while you get some rest.',
        'A soft landing for your thoughts, whenever you’re ready to sleep.'
      ],
      'Sassy Toad': [
        'It is past midnight. Go to sleep, you nocturnal cryptid.',
        'Logging {mood} at this hour? The moon has questions.',
        'Even the owls are judging your sleep schedule right now.',
        'My midnight office hours consist entirely of pretending to sleep.',
        'The stars asked me to remind you that blankets exist.'
      ],
      'Unhinged Goblin': [
        '3 AM GOBLIN HOURS! What shiny trash are we overthinking tonight?!',
        'THE MOON HAS THE NIGHT SHIFT! Please let it work in peace!',
        'The void stared back and told you to close your eyes!',
        'MIDNIGHT COUNCIL ADJOURNED! Deploy the blanket!',
        'The nocturnal moths demand a bedtime story!'
      ]
    },
    returning: {
      'Gentle Fern': [
        'Welcome back! I swept away the dust bunnies while you were out.',
        'No worries about the cloudy days. Your garden is always waiting.',
        'Glad to see you back in the clearing today.',
        'The moss kept your spot warm for {count} days.',
        'A fresh page is yours whenever you need one.'
      ],
      'Sassy Toad': [
        'Oh, look who finally remembered I exist.',
        'I had to fight off {count} dust bunnies while you ghosted your terrarium.',
        'Back from the Fog of War, I see. Did you bring snacks?',
        'Your desk developed a fern while you were away. It has seniority now.',
        'Welcome back. I’ve only reorganized the entire twig cabinet twice.'
      ],
      'Unhinged Goblin': [
        'YOU SURVIVED THE VOID! I almost sold your flower pots to a beetle!',
        'WHERE WERE YOU?! THE MOSS STARTED FORMING A UNION!',
        'Dust bunnies tried to eat me! The fog is a terrible roommate!',
        'THE WANDERER RETURNS! Hide the emergency acorns!',
        'After {count} days away, the beetles have elected a mayor!'
      ]
    },
    incinerated: {
      'Gentle Fern': [
        'Poof. Gone into the soil. Let the ferns carry that weight for you now.',
        'Sometimes turning a hard day into fertilizer is the best magic.',
        'The ashes can feed something new. The words can rest.',
        'A little warmth for the roots, and a little space for you.',
        'The note has settled into the soil. Take your time.'
      ],
      'Sassy Toad': [
        'Well, that was dramatic. Good thing this terrarium is fireproof.',
        'Ash to ash, dust to moss. Feeling lighter, arsonist?',
        'The soil thanks you for your extremely theatrical contribution.',
        'I’ll file that under compost. My filing system is quite advanced.',
        'A magnificent exit for a piece of stationery.'
      ],
      'Unhinged Goblin': [
        'BURN IT ALL! DELICIOUS EMOTIONAL ASHES FOR THE SOIL!',
        'YES! FEED THE FLAMES! THE MUSHROOMS ARE APPLAUDING!',
        'THE SCROLL HAS BECOME SEASONING FOR THE EARTH!',
        'POOF! THE COMPOST WIZARD STRIKES AGAIN!',
        'THE EMBERS DEMAND A DRAMATIC CURTAIN CALL!'
      ]
    }
  };
  function pick({category='steady',tone='Sassy Toad',count=1,mood='your mood',seed=''}={}) {
    const group=lines[category] || lines.steady;
    const list=group[tone] || group['Sassy Toad'];
    let hash=2166136261;
    for(const ch of String(seed)+'|'+category+'|'+tone)hash=Math.imul(hash ^ ch.charCodeAt(0),16777619)>>>0;
    return list[hash%list.length].replaceAll('{count}',String(count)).replaceAll('{mood}',String(mood));
  }
  const gloomyMoods=new Set([6,9,13,14,15,19]);
  const energeticMoods=new Set([0,1,2,3,4,12]);
  const dayNumber=date=>Date.parse(date+'T00:00:00Z')/86400000;
  const family=mood=>gloomyMoods.has(mood)?'gloomy':energeticMoods.has(mood)?'energetic':'steady';
  function context({date,mood,entries=[],hour=new Date().getHours(),minute=new Date().getMinutes(),incinerated=false,excludeId=null}={}) {
    if(incinerated)return {category:'incinerated',count:1};
    const byDay=new Map();
    for(const e of entries)if(e.id!==excludeId && e.date<date && Number.isInteger(e.mood))byDay.set(e.date,e.mood);
    const day=dayNumber(date), previous=[...byDay.keys()].sort().at(-1);
    const gap=previous?day-dayNumber(previous)-1:0;
    if(gap>=3)return {category:'returning',count:gap};
    const group=family(mood);let count=1;
    while(byDay.has(new Date((day-count)*86400000).toISOString().slice(0,10)) &&
      family(byDay.get(new Date((day-count)*86400000).toISOString().slice(0,10)))===group)count++;
    if(count>=3 && group!=='steady')return {category:group,count};
    const minutes=hour*60+minute;
    const category=minutes<=270?'lateNight':minutes<720?'morning':minutes<1020?'afternoon':'evening';
    return {category,count};
  }
  return {lines,pick,context};
})();
