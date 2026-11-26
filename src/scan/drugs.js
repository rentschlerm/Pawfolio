// Common veterinary medicines (generic + brand names seen in PH clinics).
// Plain-language, general info only — the vet's instructions always come first.

const D = (key, names, cls, use, side, tips) => ({ key, names, cls, use, side, tips });

export const DRUGS = [
  // Antibiotics
  D('amoxicillin', ['Amoxicillin', 'Amoxil', 'Amoxi'], 'Antibiotic', 'Treats bacterial infections (skin, wounds, urinary, respiratory).', 'Upset stomach, soft stool, less appetite.', 'Give the full course even if your pet looks better. Can be given with food to reduce stomach upset.'),
  D('coamox', ['Co-?amoxiclav', 'Amoxicillin[- ]?clavulan\\w*', 'Clavamox', 'Synulox', 'Augmentin'], 'Antibiotic', 'A stronger amoxicillin combo for bacterial infections of skin, mouth, urinary tract and lungs.', 'Vomiting, diarrhea, drooling.', 'Give with food. Finish the whole course.'),
  D('cefalexin', ['Ceph?alexin', 'Cefalexin', 'Rilexine'], 'Antibiotic', 'Common for skin infections (pyoderma) and wounds.', 'Vomiting, diarrhea.', 'Skin infections often need 3+ weeks — don’t stop early.'),
  D('doxycycline', ['Doxycycline', 'Doxy', 'Ronaxan', 'Vibramycin'], 'Antibiotic', 'The main treatment for tick-borne diseases like Ehrlichia and Anaplasma; also respiratory infections.', 'Vomiting, less appetite.', 'Give with food and follow with water or a treat — a pill stuck in the throat (especially cats) can cause irritation. Usually given for about 4 weeks for Ehrlichia.'),
  D('metronidazole', ['Metronidazole', 'Flagyl'], 'Antibiotic / antiparasitic', 'Used for diarrhea, Giardia and some gut or dental infections.', 'Bitter taste and drooling, less appetite. Rarely wobbliness at high doses — call your vet if this happens.', 'Very bitter — don’t crush; hide in a treat.'),
  D('enrofloxacin', ['Enrofloxacin', 'Baytril'], 'Antibiotic', 'Treats urinary, skin and respiratory infections.', 'Upset stomach. In cats, high doses can affect eyesight; in growing puppies it can affect joints.', 'Use only the dose your vet prescribed.'),
  D('clindamycin', ['Clindamycin', 'Antirobe'], 'Antibiotic', 'Used for dental, bone and skin infections, and toxoplasmosis.', 'Vomiting, diarrhea.', 'Follow with water so the capsule doesn’t stick in the throat.'),
  D('azithromycin', ['Azithromycin', 'Zithromax'], 'Antibiotic', 'Respiratory infections and some parasites.', 'Upset stomach.', 'Often given for a short course — follow the exact schedule.'),
  D('sulfa', ['Co-?trimoxazole', 'Trimethoprim[- ]?sulfa\\w*', 'Bactrim'], 'Antibiotic', 'Urinary and other bacterial infections.', 'Can cause dry eye, skin reactions, or joint pain in some dogs.', 'Make sure fresh water is always available.'),
  // Antiparasitics
  D('ivermectin', ['Ivermectin', 'Heartgard', 'Ivomec'], 'Antiparasitic', 'Heartworm prevention and treatment of mites and some worms.', 'Usually well tolerated at prevention doses. Herding breeds (Collies, Shelties, Aussies) can be very sensitive.', 'Never use farm-animal ivermectin products on pets without your vet.'),
  D('milbemycin', ['Milbemycin', 'Milbemax', 'Interceptor', 'Program Plus'], 'Antiparasitic', 'Heartworm prevention plus intestinal worms.', 'Rarely vomiting or tiredness.', 'Usually given monthly with food.'),
  D('praziquantel', ['Praziquantel', 'Drontal', 'Droncit', 'Cestocur'], 'Dewormer', 'Kills tapeworms (often combined with other dewormers).', 'Rarely drooling or vomiting.', 'Tapeworms come from fleas — treat fleas too.'),
  D('pyrantel', ['Pyrantel', 'Nemex', 'Combantrin', 'Canex'], 'Dewormer', 'Kills roundworms and hookworms — a common puppy/kitten dewormer.', 'Rarely vomiting.', 'Puppies and kittens need repeated doses (often every 2 weeks early on).'),
  D('fenbendazole', ['Fenbendazole', 'Panacur'], 'Dewormer', 'Treats roundworms, hookworms, whipworms and Giardia.', 'Usually well tolerated.', 'Usually given once daily for 3–5 days in a row.'),
  D('afoxolaner', ['Afoxolaner', 'NexGard'], 'Flea & tick prevention', 'Monthly chewable that kills fleas and ticks.', 'Rarely vomiting or itchiness; very rarely seizures in dogs with a seizure history.', 'Give with food once a month. Mark the date!'),
  D('fluralaner', ['Fluralaner', 'Bravecto'], 'Flea & tick prevention', 'Kills fleas and ticks for up to 12 weeks per dose.', 'Rarely vomiting or less appetite.', 'Give with food. Next dose in about 3 months.'),
  D('sarolaner', ['Sarolaner', 'Simparica'], 'Flea & tick prevention', 'Monthly chewable for fleas, ticks and mites.', 'Rarely vomiting or diarrhea.', 'Give once a month.'),
  D('selamectin', ['Selamectin', 'Revolution'], 'Flea, heartworm & mite prevention', 'Monthly spot-on for fleas, heartworm, ear mites and some worms.', 'Temporary hair clumping or redness where applied.', 'Apply to the skin between the shoulder blades, not on the fur.'),
  D('fipronil', ['Fipronil', 'Frontline'], 'Flea & tick prevention', 'Spot-on or spray that kills fleas and ticks.', 'Mild skin irritation where applied.', 'Avoid bathing for 2 days before and after applying.'),
  D('imidocarb', ['Imidocarb', 'Imizol'], 'Antiparasitic injection', 'Treats Babesia (and sometimes Ehrlichia) blood parasites.', 'Drooling, runny nose, restlessness shortly after the injection.', 'Given at the clinic; a second dose is often needed after 2 weeks.'),
  // Pain & inflammation
  D('meloxicam', ['Meloxicam', 'Metacam', 'Loxicom'], 'Pain reliever (NSAID)', 'Relieves pain and inflammation — joints, after surgery, injuries.', 'Vomiting, less appetite, black/tarry stool (stop and call your vet).', 'Give with food. Never combine with steroids or other painkillers. Never give human painkillers.'),
  D('carprofen', ['Carprofen', 'Rimadyl'], 'Pain reliever (NSAID)', 'Pain and inflammation for dogs (arthritis, after surgery).', 'Vomiting, diarrhea, black stool, rarely liver effects.', 'Give with food. Not for cats unless your vet says so.'),
  D('tramadol', ['Tramadol'], 'Pain reliever', 'Moderate pain relief.', 'Sleepiness, constipation, drooling (it tastes bitter).', 'May make your pet sleepy — watch on stairs.'),
  D('gabapentin', ['Gabapentin', 'Neurontin'], 'Pain & calming', 'Nerve pain, chronic pain, and to calm pets before vet visits.', 'Sleepiness, wobbliness.', 'Human liquid versions may contain xylitol — use only what the vet prescribed.'),
  D('prednisone', ['Prednis(ol)?one', 'Pred'], 'Steroid', 'Reduces inflammation and allergic itching; also used for immune diseases.', 'More thirst, peeing and hunger; panting. Long-term use has more side effects.', 'Don’t stop suddenly — your vet will tell you how to taper. Don’t combine with NSAIDs like meloxicam.'),
  D('dexamethasone', ['Dexamethasone', 'Dexa'], 'Steroid', 'Strong anti-inflammatory for allergies, inflammation and shock.', 'Thirst, hunger, peeing more.', 'Follow tapering instructions exactly.'),
  // Allergy & skin
  D('oclacitinib', ['Oclacitinib', 'Apoquel'], 'Anti-itch', 'Fast relief of allergic itching in dogs.', 'Occasional vomiting or diarrhea.', 'Usually twice daily for 2 weeks, then once daily.'),
  D('cetirizine', ['Cetirizine', 'Zyrtec'], 'Antihistamine', 'Mild allergies and itching.', 'Mild sleepiness.', 'Use plain cetirizine only — not “-D” versions with decongestants.'),
  D('diphenhydramine', ['Diphenhydramine', 'Benadryl'], 'Antihistamine', 'Allergic reactions, insect bites, motion sickness.', 'Sleepiness, dry mouth.', 'Only the plain version, at the vet’s dose.'),
  D('ketoconazole', ['Ketoconazole'], 'Antifungal', 'Fungal and yeast skin infections (oral or shampoo).', 'Upset stomach; rarely liver effects with long use.', 'Shampoos usually need 10 minutes of contact before rinsing.'),
  D('itraconazole', ['Itraconazole', 'Itrafungol'], 'Antifungal', 'Ringworm and other fungal infections.', 'Less appetite, vomiting.', 'Ringworm spreads to people — wash hands and bedding.'),
  D('chlorhexidine', ['Chlorhexidine', 'Hibiscrub', 'Malaseb'], 'Antiseptic', 'Cleans wounds and treats skin infections (shampoo/solution).', 'Mild skin dryness.', 'Keep out of eyes and ears unless the product says it’s safe.'),
  // Stomach & gut
  D('famotidine', ['Famotidine', 'Pepcid'], 'Stomach acid reducer', 'Reduces stomach acid — for vomiting, ulcers or protecting the stomach.', 'Rarely any.', 'Usually given before meals.'),
  D('omeprazole', ['Omeprazole', 'Losec', 'Gastrogard'], 'Stomach acid reducer', 'Treats and prevents stomach ulcers.', 'Rarely diarrhea.', 'Best given 30 min before food. Don’t crush.'),
  D('sucralfate', ['Sucralfate', 'Carafate'], 'Stomach protector', 'Coats and protects stomach ulcers.', 'Constipation.', 'Give on an empty stomach, 1–2 hours apart from other meds.'),
  D('maropitant', ['Maropitant', 'Cerenia'], 'Anti-vomiting', 'Stops vomiting and motion sickness.', 'Drooling; injection may sting.', 'For car rides, give about 2 hours before travel.'),
  D('metoclopramide', ['Metoclopramide', 'Plasil', 'Reglan'], 'Anti-vomiting', 'Reduces vomiting and helps the stomach empty.', 'Restlessness.', 'Usually given before meals.'),
  D('lactulose', ['Lactulose'], 'Laxative', 'Constipation; also some liver conditions.', 'Gas, loose stool.', 'Adjust only with your vet’s advice.'),
  D('probiotic', ['Probiotics?', 'FortiFlora', 'Proviable', 'Erceflora'], 'Gut supplement', 'Supports healthy gut bacteria during diarrhea or antibiotics.', 'Rarely gas.', 'Give a few hours apart from antibiotics.'),
  // Heart, kidney, hormones
  D('furosemide', ['Furosemide', 'Lasix'], 'Diuretic', 'Removes extra fluid, mainly in heart failure.', 'Peeing a lot, thirst, dehydration.', 'Always leave plenty of water out.'),
  D('pimobendan', ['Pimobendan', 'Vetmedin'], 'Heart medicine', 'Helps a weak heart pump better.', 'Rarely less appetite.', 'Give about 1 hour before food.'),
  D('enalapril', ['Enalapril', 'Benazepril', 'Fortekor'], 'Heart & kidney medicine (ACE inhibitor)', 'Lowers blood pressure and protein loss in urine; supports heart and kidneys.', 'Tiredness, upset stomach.', 'Your vet may check kidney values after starting.'),
  D('levothyroxine', ['Levothyroxine', 'Thyroxine', 'Soloxine'], 'Thyroid hormone', 'Treats low thyroid (hypothyroidism) in dogs.', 'Too much can cause restlessness, thirst or weight loss.', 'Give at the same times daily; rechecks are needed.'),
  D('methimazole', ['Methimazole', 'Felimazole'], 'Thyroid medicine', 'Treats overactive thyroid (hyperthyroidism) in cats.', 'Vomiting, less appetite, itchy face.', 'Wear gloves if using the gel form.'),
  D('insulin', ['Insulin', 'Caninsulin', 'Vetsulin', 'Glargine', 'Lantus', 'ProZinc'], 'Diabetes medicine', 'Controls blood sugar in diabetic pets.', 'Too much causes low blood sugar: weakness, wobbling, seizures — rub honey on gums and call your vet.', 'Give with meals at the same times each day. Roll, don’t shake, the bottle.'),
  D('phenobarbital', ['Phenobarbital', 'Phenobarb'], 'Seizure medicine', 'Controls epilepsy and seizures.', 'Sleepiness, hunger, thirst at first.', 'Never skip or stop suddenly. Regular blood tests are needed.'),
  // Supplements
  D('liver', ['Silymarin', 'Milk thistle', 'SAMe', 'Denamarin', 'Liverolin', 'Liv\\.? ?52'], 'Liver supplement', 'Supports liver health.', 'Rarely upset stomach.', 'Usually given on an empty stomach.'),
  D('iron', ['Iron', 'Ferrous', 'Hematinic', 'Hemacare', 'Nutri-?Blend', 'Pet-?Tabs'], 'Blood supplement', 'Supports red blood cell production, often after anemia or blood parasites.', 'Dark stool, constipation, upset stomach.', 'Keep away from children — iron overdose is dangerous.'),
  D('vitb', ['Vitamin B', 'B-?complex', 'Vitamin B12', 'Cobalamin'], 'Vitamin', 'Supports appetite, nerves and blood cell production.', 'Rarely any.', ''),
  D('omega', ['Omega[- ]?3', 'Fish oil', 'Welactin'], 'Supplement', 'Supports skin, coat, joints and kidneys.', 'Fishy breath, soft stool.', 'Start with a smaller amount and increase.'),
  D('joint', ['Glucosamine', 'Chondroitin', 'Cosequin', 'Dasuquin'], 'Joint supplement', 'Supports joints, especially in older or large pets.', 'Rarely upset stomach.', 'Takes several weeks to show effects.'),
  // Eyes & ears
  D('tobramycin', ['Tobramycin', 'Tobrex', 'Tobradex'], 'Antibiotic eye drops', 'Eye infections.', 'Mild stinging.', 'Don’t touch the bottle tip to the eye. Wait 5 min between different eye drops.'),
  D('ofloxacin', ['Ofloxacin', 'Ciprofloxacin', 'Ciloxan'], 'Antibiotic eye/ear drops', 'Eye or ear infections.', 'Mild stinging.', ''),
  D('earmed', ['Otomax', 'Surolan', 'Posatex', 'Easotic', 'Osurnia'], 'Ear medicine', 'Treats ear infections (bacteria, yeast, inflammation).', 'Head shaking right after.', 'Massage the base of the ear after applying. Clean ears as your vet showed you.'),
];

export const ABBREVIATIONS = [
  ['SID / OD / q24h', 'Once a day'],
  ['BID / q12h', 'Twice a day (about every 12 hours)'],
  ['TID / q8h', 'Three times a day (about every 8 hours)'],
  ['QID / q6h', 'Four times a day'],
  ['EOD / q48h', 'Every other day'],
  ['PRN', 'Only when needed'],
  ['PO', 'By mouth'],
  ['SC / SQ', 'Injection under the skin'],
  ['IM', 'Injection into the muscle'],
  ['IV', 'Into the vein'],
  ['tab / cap', 'Tablet / capsule'],
  ['½ tab', 'Half a tablet'],
  ['mL / cc', 'Milliliter (cc = mL)'],
  ['mg/kg', 'Milligrams per kilogram of body weight'],
  ['AC / PC', 'Before meals / after meals'],
  ['OD / OS / OU (eyes)', 'Right eye / left eye / both eyes'],
  ['AD / AS / AU (ears)', 'Right ear / left ear / both ears'],
  ['x 7d / x 7 days', 'For 7 days'],
  ['Sig.', 'Directions for use'],
  ['Rx', 'Prescription'],
];

const rx = (s) => new RegExp(`(^|[^A-Za-z])(${s})(?![A-Za-z])`, 'i');
const COMPILED = DRUGS.map((d) => ({ d, re: rx(d.names.join('|')) }));

export function findDrugs(text) {
  return COMPILED.filter(({ re }) => re.test(text)).map(({ d }) => d);
}
export function drugForName(name) {
  if (!name) return null;
  const hit = COMPILED.find(({ re }) => re.test(name));
  return hit ? hit.d : null;
}

// Turn a regex-style alias into a readable name.
export const drugLabel = (n) => n.replace(/\[[^\]]*\]\??/g, '-').replace(/\\w\*|\\/g, '').replace(/\(([^)]*)\)\?/g, '$1').replace(/[?*]/g, '').replace(/-+/g, '-');
