// General reference info. Always confirm with your vet.
// level: 'danger' | 'caution' | 'safe'
export const FOODS = [
  { name: 'Chocolate / cocoa', level: 'danger', who: 'Dogs & cats', why: 'Theobromine & caffeine: vomiting, tremors, seizures. Dark & baking chocolate are worst.' },
  { name: 'Grapes & raisins', level: 'danger', who: 'Dogs (cats too)', why: 'Can cause sudden kidney failure, even in small amounts.' },
  { name: 'Xylitol (sugar-free gum, candy, some peanut butter)', level: 'danger', who: 'Dogs', why: 'Causes a rapid drop in blood sugar and liver failure.' },
  { name: 'Onion, garlic, leeks, chives', level: 'danger', who: 'Dogs & cats', why: 'Damage red blood cells (anemia). Includes powders and cooked forms. Cats are extra sensitive.' },
  { name: 'Macadamia nuts', level: 'danger', who: 'Dogs', why: 'Weakness, vomiting, tremors, fever.' },
  { name: 'Alcohol', level: 'danger', who: 'All pets', why: 'Vomiting, low blood sugar, breathing problems, coma.' },
  { name: 'Coffee, tea, energy drinks', level: 'danger', who: 'All pets', why: 'Caffeine: restlessness, racing heart, tremors.' },
  { name: 'Raw yeast dough', level: 'danger', who: 'Dogs & cats', why: 'Expands in the stomach and produces alcohol.' },
  { name: 'Cooked bones', level: 'danger', who: 'Dogs & cats', why: 'Splinter and can tear or block the gut.' },
  { name: 'Lilies (all parts, even pollen & vase water)', level: 'danger', who: 'Cats', why: 'Cause kidney failure in cats. Emergency.' },
  { name: 'Sago palm', level: 'danger', who: 'Dogs & cats', why: 'Seeds are extremely toxic to the liver.' },
  { name: 'Human painkillers (paracetamol, ibuprofen)', level: 'danger', who: 'Dogs & cats', why: 'Paracetamol can be fatal to cats; ibuprofen damages stomach & kidneys. Never give without a vet.' },
  { name: 'Rat poison, antifreeze, insecticides', level: 'danger', who: 'All pets', why: 'Life-threatening. Go to a vet immediately and bring the packaging.' },
  { name: 'Essential oils (tea tree, eucalyptus, citrus)', level: 'danger', who: 'Cats (dogs in high doses)', why: 'Cats can’t process many oils; can cause liver damage. Avoid diffusers near cats.' },
  { name: 'Cigarettes / vapes / nicotine', level: 'danger', who: 'All pets', why: 'Nicotine poisoning: vomiting, tremors, seizures.' },
  { name: 'Cannabis', level: 'danger', who: 'All pets', why: 'Wobbliness, dribbling urine, slow heart rate.' },
  { name: 'Avocado', level: 'caution', who: 'Dogs & cats (dangerous to birds)', why: 'Persin can upset the stomach; pit is a choking hazard. Toxic to birds and rabbits.' },
  { name: 'Salty snacks (chips, chicharon)', level: 'caution', who: 'All pets', why: 'Too much salt causes vomiting and sodium poisoning.' },
  { name: 'Milk & dairy', level: 'caution', who: 'Cats & dogs', why: 'Many adult pets are lactose intolerant — diarrhea.' },
  { name: 'Fatty food & lechon skin', level: 'caution', who: 'Dogs & cats', why: 'Can trigger pancreatitis.' },
  { name: 'Raw fish / raw meat', level: 'caution', who: 'Dogs & cats', why: 'Bacteria and parasites. Raw fish fed often can cause vitamin B1 deficiency in cats.' },
  { name: 'Mango / fruit seeds & pits', level: 'caution', who: 'Dogs', why: 'Flesh is OK in moderation; pits can block the gut. Apple seeds contain cyanide compounds.' },
  { name: 'Corn on the cob', level: 'caution', who: 'Dogs', why: 'Kernels are OK, but the cob causes intestinal blockage.' },
  { name: 'Plain cooked chicken (no bones, no seasoning)', level: 'safe', who: 'Dogs & cats', why: 'Good bland protein, e.g. for upset tummies.' },
  { name: 'Plain cooked rice', level: 'safe', who: 'Dogs & cats', why: 'Easy to digest. Common with chicken for a bland diet.' },
  { name: 'Plain cooked egg', level: 'safe', who: 'Dogs & cats', why: 'Protein-rich. Cook fully, no salt or oil.' },
  { name: 'Carrots', level: 'safe', who: 'Dogs (cats cooked)', why: 'Low-calorie crunchy treat.' },
  { name: 'Pumpkin / kalabasa (plain, cooked)', level: 'safe', who: 'Dogs & cats', why: 'Fiber — helps with both diarrhea and constipation.' },
  { name: 'Banana', level: 'safe', who: 'Dogs', why: 'OK in small amounts; high in sugar.' },
  { name: 'Watermelon (seedless, no rind)', level: 'safe', who: 'Dogs', why: 'Hydrating summer treat.' },
  { name: 'Blueberries', level: 'safe', who: 'Dogs', why: 'Antioxidant-rich, low calorie.' },
  { name: 'Apple (no seeds or core)', level: 'safe', who: 'Dogs', why: 'Fiber and vitamins. Remove seeds.' },
  { name: 'Plain cooked fish (boneless)', level: 'safe', who: 'Dogs & cats', why: 'Good protein and omega-3. Remove all bones.' },
  { name: 'Cucumber', level: 'safe', who: 'Dogs', why: 'Very low calorie, hydrating.' },
  { name: 'Peanut butter (xylitol-free)', level: 'safe', who: 'Dogs', why: 'Check the label for xylitol first! Small amounts only.' },
];

export const FIRST_AID = [
  { title: 'Poisoning', icon: 'skull', text: 'Call your vet immediately. Do NOT make your pet vomit unless a vet tells you to. Bring the packaging or a photo of what was eaten.' },
  { title: 'Heatstroke', icon: 'sunny', text: 'Heavy panting, drooling, red gums, collapse. Move to shade, wet with cool (not ice-cold) water, offer small sips, and go to a vet right away. Never leave pets in a parked car.' },
  { title: 'Bleeding', icon: 'bandage', text: 'Press a clean cloth firmly on the wound for several minutes. Don’t keep lifting it to check. Go to the vet if it won’t stop or is deep.' },
  { title: 'Choking', icon: 'warning', text: 'If you can see the object, carefully try to remove it. Don’t push it deeper. If your pet can’t breathe or collapses, go to an emergency vet immediately.' },
  { title: 'Seizure', icon: 'pulse', text: 'Keep away from stairs and hard objects. Don’t put your hand in their mouth. Time the seizure. Over 3–5 minutes or repeated seizures = emergency.' },
  { title: 'Dog bite / scratch on a person', icon: 'medkit', text: 'Wash the wound with soap and running water for 15 minutes and see a doctor or animal bite center for rabies advice.' },
];

export const EMERGENCY_SIGNS = [
  'Trouble breathing or blue/pale gums',
  'Collapse, can’t stand, or unresponsive',
  'Seizures',
  'Swollen, hard belly with retching but nothing comes out (bloat)',
  'Ate something toxic',
  'Heavy bleeding or major trauma (hit by a vehicle)',
  'Straining to pee with nothing coming out (especially male cats)',
  'Repeated vomiting or bloody diarrhea',
  'Heatstroke signs',
];

export const GUIDES = [
  {
    title: 'Puppy vaccines (typical)',
    icon: 'shield-checkmark',
    items: [
      '6–8 weeks: first 5-in-1 / 6-in-1 combo shot',
      'Boosters every 2–4 weeks until about 16 weeks',
      'Anti-rabies: around 3 months, then yearly (required by law in the Philippines)',
      'Kennel cough / Leptospirosis: per your vet’s advice',
      'Adult boosters: usually yearly, per your vet',
    ],
  },
  {
    title: 'Kitten vaccines (typical)',
    icon: 'shield-checkmark',
    items: [
      '6–8 weeks: first 3-in-1 / 4-in-1 (FVRCP) shot',
      'Boosters every 3–4 weeks until about 16 weeks',
      'Anti-rabies: around 3 months, then yearly',
      'FeLV: for cats that go outside or live with other cats',
    ],
  },
  {
    title: 'Deworming (typical)',
    icon: 'bug',
    items: [
      'Puppies & kittens: every 2 weeks until 12 weeks old',
      'Then monthly until 6 months old',
      'Adults: every 3 months, or as your vet advises',
      'Flea, tick & heartworm prevention: usually monthly — ask your vet which product fits',
    ],
  },
  {
    title: 'Hot-weather safety',
    icon: 'sunny',
    items: [
      'Walk early morning or evening — hot pavement burns paws (test with your hand for 7 seconds)',
      'Always leave fresh water and shade',
      'Flat-faced breeds (Shih Tzu, Pug, Persian) overheat fast',
      'Never leave pets in a parked car, even for a few minutes',
    ],
  },
  {
    title: 'Pet first-aid kit',
    icon: 'medkit',
    items: [
      'Gauze, bandage roll, medical tape',
      'Saline solution for flushing wounds/eyes',
      'Blunt-tip scissors and tweezers / tick remover',
      'Digital thermometer',
      'Towel and a muzzle (even gentle pets may bite when hurt)',
      'Copy of your Pet ID (share it from the pet’s profile)',
    ],
  },
  {
    title: 'Typhoon / evacuation prep',
    icon: 'thunderstorm',
    items: [
      'Keep a carrier or leash ready by the door',
      'Pack 3+ days of food, water and meds',
      'Have vet records on your phone (this app!) and a recent photo',
      'Collar with ID tag and your phone number',
    ],
  },
];
