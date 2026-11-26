// Built-in veterinary lab reference library.
// Ranges are TYPICAL adult reference intervals (US conventional units) and vary by lab, machine and age.
// The app always prefers the reference range printed on the pet's own report.
// Sources: typical in-clinic analyzer intervals (e.g. IDEXX/Abaxis style). Educational use only.

export const GROUPS = {
  blood: { name: 'Red cells & oxygen', icon: 'water', about: 'Red blood cells carry oxygen around the body.' },
  immune: { name: 'White cells & immunity', icon: 'shield', about: 'White blood cells fight infection and inflammation.' },
  clotting: { name: 'Clotting', icon: 'bandage', about: 'Platelets help blood clot.' },
  kidney: { name: 'Kidneys', icon: 'funnel', about: 'Kidneys filter waste from the blood.' },
  liver: { name: 'Liver', icon: 'flask', about: 'The liver processes nutrients, medicines and toxins.' },
  protein: { name: 'Proteins & hydration', icon: 'nutrition', about: 'Blood proteins reflect nutrition, hydration, liver function and immune activity.' },
  sugar: { name: 'Blood sugar & fats', icon: 'cube', about: 'Energy and metabolism markers.' },
  pancreas: { name: 'Pancreas', icon: 'pulse', about: 'The pancreas helps digest food and controls blood sugar.' },
  minerals: { name: 'Electrolytes & minerals', icon: 'flash', about: 'Salts and minerals keep nerves, muscles and the heart working.' },
};

const A = (key, name, group, aliases, unit, dog, cat, about, high, low, unitAlts = []) => ({ key, name, group, aliases, unit, ranges: { Dog: dog, Cat: cat }, about, high, low, unitAlts });

export const ANALYTES = [
  // ---- CBC ----
  A('WBC', 'White blood cells (WBC)', 'immune', ['WBC', 'White blood cells?', 'Leukocytes?', 'Total WBC'], 'K/µL', [5.05, 16.76], [2.87, 17.02],
    'The total number of infection-fighting cells.',
    'Often seen with infection, inflammation, stress or excitement during the blood draw, or steroid medicine.',
    'Can happen with some viral infections (such as parvo in dogs or panleukopenia in cats), overwhelming infection, or bone-marrow problems.',
    ['10^9/L', 'x10^9/L', '10^3/µL', '10^3/uL', 'x10³/µL', 'K/uL']),
  A('NEU', 'Neutrophils', 'immune', ['NEU', 'NEUT', 'Neutrophils?', 'Segmenters', 'Segs', 'GRAN'], 'K/µL', [2.95, 11.64], [2.3, 10.29],
    'First-responder white cells that fight bacteria.',
    'Usually points to bacterial infection, inflammation, stress or steroid use.',
    'Can be seen with severe infection, some viruses (parvo) or bone-marrow suppression.', ['10^9/L', 'K/uL']),
  A('LYM', 'Lymphocytes', 'immune', ['LYM', 'LYMPH', 'Lymphocytes?'], 'K/µL', [1.05, 5.1], [0.92, 6.88],
    'White cells involved in long-term immunity and fighting viruses.',
    'Can be seen in young animals, after vaccination, with chronic infection or (rarely) certain cancers.',
    'Commonly caused by stress or steroids; also some viral infections.', ['10^9/L', 'K/uL']),
  A('MONO', 'Monocytes', 'immune', ['MONO', 'Monocytes?'], 'K/µL', [0.16, 1.12], [0.05, 0.67],
    'White cells that clean up debris and fight long-standing infections.',
    'Often seen with chronic inflammation, infection or stress.',
    'A low count is usually not significant on its own.', ['10^9/L', 'K/uL']),
  A('EOS', 'Eosinophils', 'immune', ['EOS', 'Eosinophils?'], 'K/µL', [0.06, 1.23], [0.17, 1.57],
    'White cells linked to parasites and allergies.',
    'Commonly caused by parasites (worms, fleas, heartworm) or allergies.',
    'Usually caused by stress or steroids; rarely a concern alone.', ['10^9/L', 'K/uL']),
  A('RBC', 'Red blood cells (RBC)', 'blood', ['RBC', 'Red blood cells?', 'Erythrocytes?'], 'M/µL', [5.65, 8.87], [6.54, 12.2],
    'The number of oxygen-carrying red cells.',
    'Most often from dehydration. Less commonly the body making too many red cells.',
    'Means anemia. Common causes include blood loss, blood parasites (like Ehrlichia or Babesia from ticks), heavy flea or worm burden, or long-term illness.',
    ['10^12/L', 'x10^12/L', '10^6/µL', '10^6/uL', 'M/uL']),
  A('HCT', 'Hematocrit (HCT / PCV)', 'blood', ['HCT', 'PCV', 'Hematocrit', 'Haematocrit', 'Packed cell volume'], '%', [37.3, 61.7], [30.3, 52.3],
    'The percentage of the blood made of red cells — the main anemia test.',
    'Usually dehydration; sometimes excitement or rarely a bone-marrow condition.',
    'Means anemia — from blood loss, tick-borne blood parasites, heavy parasite load, kidney disease or other illness. Very low values can be an emergency.', ['L/L']),
  A('HGB', 'Hemoglobin (HGB)', 'blood', ['HGB', 'HB', 'Hemoglobin', 'Haemoglobin'], 'g/dL', [13.1, 20.5], [9.8, 16.2],
    'The oxygen-carrying protein inside red cells.',
    'Usually dehydration.',
    'Usually goes along with anemia (see HCT).'),
  A('MCV', 'Mean cell volume (MCV)', 'blood', ['MCV'], 'fL', [61.6, 73.5], [39, 56],
    'The average size of red cells.',
    'Larger cells can mean the body is making new red cells (recovering from anemia).',
    'Smaller cells can point to iron deficiency, often from chronic blood loss (e.g. heavy hookworm or flea burden).'),
  A('PLT', 'Platelets (PLT)', 'clotting', ['PLT', 'Platelets?', 'Thrombocytes?'], 'K/µL', [148, 484], [151, 600],
    'Cell fragments that help blood clot.',
    'Can be seen with inflammation, iron deficiency or after bleeding.',
    'Very common with tick-borne diseases like Ehrlichia and Anaplasma. Also immune problems or bleeding. Note: cat platelets often clump in the sample and read falsely low — your vet may recheck with a smear.',
    ['10^9/L', 'x10^9/L', '10^3/µL', '10^3/uL', 'K/uL']),

  // ---- Chemistry ----
  A('GLU', 'Glucose (blood sugar)', 'sugar', ['GLU', 'Glucose', 'Blood sugar', 'FBS', 'RBS'], 'mg/dL', [74, 143], [71, 159],
    'The main sugar in the blood that fuels the body.',
    'Can be from stress or excitement (very common in cats at the clinic), a recent meal, steroids, or diabetes if persistently high.',
    'Can be seen in tiny puppies/kittens, toy breeds, infection, liver problems or a sample left too long before testing. Very low sugar can cause weakness or seizures.', [], ),
  A('BUN', 'Blood urea nitrogen (BUN)', 'kidney', ['BUN', 'Urea nitrogen', 'Urea N'], 'mg/dL', [7, 27], [16, 36],
    'A waste product filtered by the kidneys.',
    'Can be from dehydration, a high-protein meal, bleeding in the gut, or reduced kidney function.',
    'Can be from low-protein diets, liver problems, or drinking a lot of water.'),
  A('CREA', 'Creatinine', 'kidney', ['CREA', 'CREAT', 'Creatinine', 'Crea'], 'mg/dL', [0.5, 1.8], [0.8, 2.4],
    'A waste product from muscles that healthy kidneys remove.',
    'Can mean the kidneys aren’t filtering well, or dehydration. Your vet may recheck with fluids and a urine test.',
    'Usually not a concern — often seen in small or thin pets with less muscle.'),
  A('SDMA', 'SDMA', 'kidney', ['SDMA'], 'µg/dL', [0, 14], [0, 14],
    'An early kidney marker that rises before creatinine does.',
    'May be an early sign of reduced kidney function. Vets often recheck and test urine.',
    'Low values are normal.', ['ug/dL']),
  A('PHOS', 'Phosphorus', 'minerals', ['PHOS', 'Phosphorus', 'Phosphate', 'IP'], 'mg/dL', [2.5, 6.8], [3.1, 7.5],
    'A mineral balanced by the kidneys and bones.',
    'Normal in growing young animals. In adults it can go with kidney disease.',
    'Uncommon; can be seen with poor nutrition or some hormone problems.'),
  A('CA', 'Calcium', 'minerals', ['CA', 'Calcium', 'Ca\\+\\+', 'TCA'], 'mg/dL', [7.9, 12.0], [7.8, 11.3],
    'Needed for bones, nerves and muscles.',
    'Can be from dehydration, some hormone problems, kidney disease or certain cancers — vets usually investigate.',
    'Often goes with low albumin. Very low calcium (e.g. in nursing mothers — eclampsia) causes tremors and is an emergency.'),
  A('TP', 'Total protein', 'protein', ['TP', 'Total protein', 'T\\.? ?Protein', 'TPRO'], 'g/dL', [5.2, 8.2], [5.7, 8.9],
    'All proteins in the blood (albumin + globulin).',
    'Often dehydration or long-term inflammation/infection.',
    'Can be from blood loss, protein loss through gut or kidneys, poor nutrition or liver problems.'),
  A('ALB', 'Albumin', 'protein', ['ALB', 'Albumin'], 'g/dL', [2.3, 4.0], [2.2, 4.0],
    'The main blood protein; made by the liver.',
    'Almost always dehydration.',
    'Can be from protein lost through the gut or kidneys, liver disease, poor nutrition or blood loss.'),
  A('GLOB', 'Globulin', 'protein', ['GLOB', 'Globulins?'], 'g/dL', [2.5, 4.5], [2.8, 5.1],
    'Proteins that include antibodies.',
    'Often long-term infection or inflammation — e.g. tick-borne disease like Ehrlichia, skin or dental infection. In cats, very high values can be a clue for FIP.',
    'Can be seen in young animals or with blood/protein loss.'),
  A('ALT', 'ALT (liver enzyme)', 'liver', ['ALT', 'SGPT', 'GPT', 'ALT ?\\(SGPT\\)'], 'U/L', [10, 125], [12, 130],
    'An enzyme that leaks out of damaged liver cells.',
    'Suggests liver cells are irritated or injured — from infection, toxins, some medicines, inflammation or other liver disease. Mild rises are common and often rechecked.',
    'Low values are not a concern.'),
  A('AST', 'AST', 'liver', ['AST', 'SGOT', 'GOT'], 'U/L', [0, 50], [0, 48],
    'An enzyme in liver and muscle.',
    'Can come from liver or muscle injury (including a difficult blood draw or exercise).',
    'Low values are not a concern.'),
  A('ALP', 'ALP (alkaline phosphatase)', 'liver', ['ALP', 'ALKP', 'Alk\\.? ?Phos(phatase)?', 'Alkaline phosphatase', 'SAP'], 'U/L', [23, 212], [14, 111],
    'An enzyme from the liver, gallbladder and bone.',
    'In dogs: very commonly from steroid medicine, growing bones in puppies, Cushing’s disease, or liver/gallbladder issues. In cats even mild rises are more meaningful — often liver disease or hyperthyroidism.',
    'Low values are not a concern.'),
  A('GGT', 'GGT', 'liver', ['GGT', 'Gamma ?GT'], 'U/L', [0, 11], [0, 4],
    'A liver/bile duct enzyme.',
    'Can point to bile flow problems or liver disease, or steroids in dogs.',
    'Low values are not a concern.'),
  A('TBIL', 'Total bilirubin', 'liver', ['TBIL', 'T\\.? ?BIL', 'Total bilirubin', 'Bilirubin'], 'mg/dL', [0, 0.9], [0, 0.9],
    'A yellow pigment from old red cells, cleared by the liver.',
    'Can cause yellow gums/eyes (jaundice). Comes from red cells breaking down (e.g. blood parasites) or liver/gallbladder disease. Usually needs prompt vet attention.',
    'Low values are normal.'),
  A('CHOL', 'Cholesterol', 'sugar', ['CHOL', 'Cholesterol'], 'mg/dL', [110, 320], [65, 225],
    'A blood fat.',
    'Often after a meal; can also go with hypothyroidism, diabetes, Cushing’s or kidney/liver conditions.',
    'Can be seen with liver problems, gut disease or poor nutrition.'),
  A('TRIG', 'Triglycerides', 'sugar', ['TRIG', 'Triglycerides?', 'TG'], 'mg/dL', [10, 100], [10, 100],
    'Blood fats from food.',
    'Very commonly because the pet ate before the test. Persistently high levels can raise pancreatitis risk.',
    'Not usually a concern.'),
  A('AMYL', 'Amylase', 'pancreas', ['AMYL', 'Amylase'], 'U/L', [500, 1500], [500, 1500],
    'A digestive enzyme from the pancreas.',
    'Can go with pancreatitis, but also kidney disease or dehydration — not very specific.',
    'Not usually a concern.'),
  A('LIPA', 'Lipase', 'pancreas', ['LIPA', 'LIP', 'Lipase'], 'U/L', [200, 1800], [100, 1400],
    'A digestive enzyme from the pancreas.',
    'Can suggest pancreatitis, especially with vomiting and belly pain. Vets often confirm with a specific pancreatic test (cPL/fPL).',
    'Not usually a concern.'),
  A('NA', 'Sodium', 'minerals', ['NA', 'Na\\+', 'Sodium'], 'mmol/L', [144, 160], [150, 165],
    'A salt that controls fluid balance.',
    'Usually dehydration or not drinking enough.',
    'Can be from vomiting/diarrhea or hormone problems like Addison’s.', ['mEq/L']),
  A('K', 'Potassium', 'minerals', ['K', 'K\\+', 'Potassium'], 'mmol/L', [3.5, 5.8], [3.5, 5.8],
    'A salt that keeps muscles and the heart working.',
    'Can be dangerous for the heart — causes include urinary blockage, kidney failure or Addison’s. Also a hemolyzed sample.',
    'Can cause weakness; seen with vomiting, diarrhea, kidney disease in cats, or poor appetite.', ['mEq/L']),
  A('CL', 'Chloride', 'minerals', ['CL', 'Cl-', 'Chloride'], 'mmol/L', [109, 122], [112, 129],
    'A salt that moves together with sodium.',
    'Usually dehydration.',
    'Often from vomiting.', ['mEq/L']),
];

// Rapid / SNAP / antigen-antibody tests (positive/negative)
export const RAPID_TESTS = [
  { key: 'HW', name: 'Heartworm', aliases: ['Heartworm', 'Dirofilaria', 'HW Ag', 'D\\.? ?immitis'],
    pos: 'Heartworm infection detected. Heartworms live in the heart and lungs and are spread by mosquitoes. It is treatable — your vet will discuss confirmation tests and a treatment plan, and exercise is usually restricted.',
    neg: 'No heartworm detected. Keep up monthly heartworm prevention — mosquitoes are year-round in the tropics.' },
  { key: 'EHR', name: 'Ehrlichia', aliases: ['Ehrlichia', 'E\\.? ?canis', 'Ehrlichiosis'],
    pos: 'Exposure to Ehrlichia, a tick-borne blood parasite very common in the Philippines. It can cause fever, low platelets, nosebleeds and anemia. It is usually treated with an antibiotic (often doxycycline) for several weeks. Tick control is key.',
    neg: 'No Ehrlichia antibodies detected. Keep up tick prevention.' },
  { key: 'ANA', name: 'Anaplasma', aliases: ['Anaplasma'],
    pos: 'Exposure to Anaplasma, a tick-borne bacteria. Can cause fever, joint pain and low platelets. Usually treated with antibiotics.',
    neg: 'No Anaplasma detected.' },
  { key: 'LYME', name: 'Lyme (Borrelia)', aliases: ['Lyme', 'Borrelia', 'B\\.? ?burgdorferi'],
    pos: 'Exposure to Lyme disease bacteria (from ticks). Many exposed dogs never get sick; your vet will decide if treatment is needed.',
    neg: 'No Lyme exposure detected.' },
  { key: 'BAB', name: 'Babesia', aliases: ['Babesia'],
    pos: 'Babesia, a tick-borne parasite that destroys red blood cells, was detected. It can cause anemia and needs prompt treatment.',
    neg: 'No Babesia detected.' },
  { key: 'PARVO', name: 'Parvovirus', aliases: ['Parvo', 'CPV', 'Parvovirus'],
    pos: 'Parvovirus detected. Parvo is a serious, highly contagious virus causing vomiting and bloody diarrhea, especially in puppies. It needs urgent hospital care. Isolate from other dogs and disinfect with diluted bleach.',
    neg: 'Parvovirus not detected. If symptoms continue, your vet may retest — early infections can test negative.' },
  { key: 'CDV', name: 'Distemper', aliases: ['Distemper', 'CDV'],
    pos: 'Distemper virus detected. A serious contagious virus affecting the lungs, gut and nervous system. Needs vet care and isolation.',
    neg: 'Distemper not detected.' },
  { key: 'CCV', name: 'Canine coronavirus', aliases: ['CCV', 'Corona(virus)?'],
    pos: 'Canine enteric coronavirus detected — usually causes milder diarrhea than parvo. Supportive care is typical.',
    neg: 'Coronavirus not detected.' },
  { key: 'GIA', name: 'Giardia', aliases: ['Giardia'],
    pos: 'Giardia, an intestinal parasite causing diarrhea, was detected. It is treatable with medication; bathing and cleaning help prevent reinfection.',
    neg: 'Giardia not detected.' },
  { key: 'FIV', name: 'FIV (feline immunodeficiency virus)', aliases: ['FIV'],
    pos: 'FIV antibodies detected. FIV weakens the immune system over time but many cats live long, normal lives with good care. Kittens under 6 months can test positive from mother’s antibodies — retesting is common.',
    neg: 'FIV not detected.' },
  { key: 'FELV', name: 'FeLV (feline leukemia virus)', aliases: ['FeLV', 'Feline leuk(a)?emia'],
    pos: 'FeLV detected. FeLV can affect the immune system and blood. Your vet may recommend retesting in a few weeks, since some cats clear the virus.',
    neg: 'FeLV not detected.' },
  { key: 'FPV', name: 'Feline panleukopenia', aliases: ['Panleuk(o)?penia', 'FPV'],
    pos: 'Panleukopenia (feline parvo) detected. A serious contagious virus — needs urgent vet care and isolation.',
    neg: 'Panleukopenia not detected.' },
];

const norm = (u) => (u || '').toLowerCase().replace(/µ|μ/g, 'u').replace(/\s/g, '').replace('³', '^3');

export function unitCompatible(analyte, unit) {
  if (!unit) return true;
  const u = norm(unit);
  return [analyte.unit, ...analyte.unitAlts].some((x) => norm(x) === u);
}

export const analyteByKey = (k) => ANALYTES.find((a) => a.key === k);
export const testByKey = (k) => RAPID_TESTS.find((t) => t.key === k);

// Decide status of one result
export function evaluate(result, species) {
  const a = analyteByKey(result.key);
  let lo = result.lo, hi = result.hi, source = 'report';
  if ((lo === undefined || lo === null || lo === '' || hi === undefined || hi === null || hi === '') && a) {
    if (!unitCompatible(a, result.unit)) return { status: 'unknown', source: 'none', note: `Units (${result.unit}) differ from the built-in reference — check the range printed on the report.` };
    const r = a.ranges[species] || a.ranges.Dog;
    lo = r[0]; hi = r[1]; source = 'typical';
  }
  const v = Number(result.value);
  if (isNaN(v) || lo === '' || hi === '' || lo === undefined || hi === undefined) return { status: 'unknown', source: 'none' };
  lo = Number(lo); hi = Number(hi);
  let status = 'normal';
  if (v > hi) status = v > hi * 1.5 ? 'very-high' : 'high';
  if (v < lo) status = v < lo * 0.6 ? 'very-low' : 'low';
  return { status, lo, hi, source };
}
