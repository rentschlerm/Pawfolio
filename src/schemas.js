import { C } from './theme';

export const SPECIES = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Hamster', 'Guinea pig', 'Fish', 'Turtle', 'Reptile', 'Other'];

export const VACCINE_PRESETS = {
  Dog: ['5-in-1 (DHPPi+L)', '6-in-1', '8-in-1', 'Anti-Rabies', 'Kennel Cough', 'Leptospirosis', 'Canine Corona'],
  Cat: ['4-in-1 (FVRCP+C)', '3-in-1 (FVRCP)', 'Anti-Rabies', 'FeLV'],
  Other: ['Anti-Rabies'],
};
export const MED_TYPES = ['Medication', 'Deworming', 'Flea & Tick', 'Heartworm', 'Supplement', 'Vitamins', 'Eye/Ear drops', 'Other'];
export const DAILY_FREQS = ['Once daily', 'Twice daily', 'Three times daily'];
export const FREQS = [...DAILY_FREQS, 'Weekly', 'Every 2 weeks', 'Monthly', 'Every 3 months', 'Every 6 months', 'Yearly', 'One time', 'As needed'];
export const FREQ_STEP = {
  Weekly: { d: 7 }, 'Every 2 weeks': { d: 14 }, Monthly: { m: 1 },
  'Every 3 months': { m: 3 }, 'Every 6 months': { m: 6 }, Yearly: { m: 12 },
};
export const DOSES_PER_DAY = { 'Once daily': 1, 'Twice daily': 2, 'Three times daily': 3 };

export const DOC_CATS = ['Vet card', 'Vaccination record', 'Lab result', 'Prescription', 'X-ray / Imaging', 'Receipt', 'Insurance', 'Registration / License', 'Microchip', 'Adoption / Pedigree', 'Photo', 'Other'];
export const EXP_CATS = ['Food', 'Vet', 'Meds', 'Grooming', 'Supplies', 'Toys', 'Treats', 'Boarding', 'Training', 'Insurance', 'Other'];
export const CONTACT_ROLES = ['Vet clinic', '24/7 Emergency', 'Groomer', 'Pet sitter', 'Pet shop', 'Trainer', 'Boarding', 'Other'];
export const REPEATS = ['None', 'Daily', 'Weekly', 'Monthly', 'Yearly'];

export const LOG_TYPES = [
  { key: 'Fed', icon: 'restaurant', color: C.primary },
  { key: 'Water', icon: 'water', color: C.blue },
  { key: 'Walk', icon: 'walk', color: C.green },
  { key: 'Potty', icon: 'leaf', color: C.teal },
  { key: 'Meds', icon: 'medkit', color: C.purple },
  { key: 'Play', icon: 'tennisball', color: C.amber },
  { key: 'Bath', icon: 'sparkles', color: C.blue },
  { key: 'Grooming', icon: 'cut', color: C.purple },
  { key: 'Vomit', icon: 'alert-circle', color: C.red },
  { key: 'Symptom', icon: 'thermometer', color: C.red },
  { key: 'Treat', icon: 'ice-cream', color: C.amber },
  { key: 'Note', icon: 'create', color: C.sub },
];
export const logType = (k) => LOG_TYPES.find((t) => t.key === k) || LOG_TYPES[LOG_TYPES.length - 1];

export const COL_META = {
  pets: { icon: 'paw', color: C.primary, label: 'Pet' },
  vaccines: { icon: 'shield-checkmark', color: C.green, label: 'Vaccination' },
  meds: { icon: 'medkit', color: C.purple, label: 'Medication' },
  visits: { icon: 'medical', color: C.blue, label: 'Vet visit' },
  weights: { icon: 'barbell', color: C.teal, label: 'Weight' },
  expenses: { icon: 'wallet', color: C.amber, label: 'Expense' },
  docs: { icon: 'document-text', color: C.primary, label: 'Document' },
  logs: { icon: 'list', color: C.sub, label: 'Care log' },
  contacts: { icon: 'call', color: C.blue, label: 'Contact' },
  reminders: { icon: 'alarm', color: C.red, label: 'Reminder' },
  labs: { icon: 'flask', color: C.blue, label: 'Lab results' },
};

const notes = { key: 'notes', label: 'Notes', type: 'multiline' };
const pet = { key: 'petId', label: 'Pet', type: 'pet', required: true };

export const SCHEMAS = {
  pets: [
    { key: 'photo', label: 'Photo', type: 'photo' },
    { key: 'name', label: 'Name', type: 'text', required: true, placeholder: 'e.g. Mochi' },
    { key: 'species', label: 'Species', type: 'select', options: SPECIES, default: 'Dog' },
    { key: 'breed', label: 'Breed', type: 'text', placeholder: 'e.g. Aspin, Shih Tzu, Puspin' },
    { key: 'sex', label: 'Sex', type: 'select', options: ['Male', 'Female', 'Unknown'] },
    { key: 'birthday', label: 'Birthday (or estimate)', type: 'date' },
    { key: 'color', label: 'Color / markings', type: 'text' },
    { key: 'neutered', label: 'Spayed / Neutered', type: 'switch' },
    { section: 'ID & registration' },
    { key: 'microchip', label: 'Microchip no.', type: 'text' },
    { key: 'license', label: 'Registration / Pet license no.', type: 'text' },
    { section: 'Health' },
    { key: 'allergies', label: 'Allergies', type: 'multiline', placeholder: 'Food, meds, environment' },
    { key: 'conditions', label: 'Medical conditions', type: 'multiline' },
    { key: 'bloodType', label: 'Blood type', type: 'text' },
    { section: 'Diet' },
    { key: 'food', label: 'Food / brand', type: 'text' },
    { key: 'feeding', label: 'Feeding schedule', type: 'text', placeholder: 'e.g. 1 cup, 2x a day' },
    { section: 'Insurance' },
    { key: 'insurance', label: 'Insurance provider', type: 'text' },
    { key: 'policy', label: 'Policy no.', type: 'text' },
    notes,
  ],
  vaccines: [
    pet,
    { key: 'name', label: 'Vaccine', type: 'suggest', required: true, suggestions: 'vaccine' },
    { key: 'dateGiven', label: 'Date given', type: 'date', default: 'today' },
    { key: 'nextDue', label: 'Next due', type: 'date', quick: [{ label: '+3 wks', d: 21 }, { label: '+1 mo', m: 1 }, { label: '+1 yr', m: 12 }], quickFrom: 'dateGiven' },
    { key: 'clinic', label: 'Clinic', type: 'text' },
    { key: 'vet', label: 'Veterinarian', type: 'text' },
    { key: 'lot', label: 'Batch / Lot no.', type: 'text' },
    { key: 'remind', label: 'Remind me before it’s due', type: 'switch', default: true },
    { key: 'images', label: 'Photo of vet card / sticker', type: 'images' },
    notes,
  ],
  meds: [
    pet,
    { key: 'type', label: 'Type', type: 'select', options: MED_TYPES, default: 'Medication' },
    { key: 'name', label: 'Name', type: 'text', required: true, placeholder: 'e.g. Bravecto, Drontal' },
    { key: 'dose', label: 'Dose', type: 'text', placeholder: 'e.g. 1 tablet, 2 ml' },
    { key: 'frequency', label: 'How often', type: 'select', options: FREQS, default: 'Once daily' },
    { key: 'times', label: 'Reminder times (24h)', type: 'text', placeholder: '08:00, 20:00', show: (v) => DAILY_FREQS.includes(v.frequency) },
    { key: 'nextDose', label: 'Next dose', type: 'date', default: 'today', show: (v) => !DAILY_FREQS.includes(v.frequency) && v.frequency !== 'As needed' },
    { key: 'startDate', label: 'Start date', type: 'date', default: 'today' },
    { key: 'endDate', label: 'End date (optional)', type: 'date' },
    { key: 'prescribedBy', label: 'Prescribed by', type: 'text' },
    { key: 'active', label: 'Currently taking', type: 'switch', default: true },
    { key: 'remind', label: 'Reminders', type: 'switch', default: true },
    { key: 'images', label: 'Prescription / label photo', type: 'images' },
    notes,
  ],
  visits: [
    pet,
    { key: 'date', label: 'Date', type: 'date', default: 'today' },
    { key: 'reason', label: 'Reason for visit', type: 'text', required: true, placeholder: 'Check-up, vaccine, limping…' },
    { key: 'clinic', label: 'Clinic', type: 'text' },
    { key: 'vet', label: 'Veterinarian', type: 'text' },
    { key: 'diagnosis', label: 'Diagnosis / findings', type: 'multiline' },
    { key: 'treatment', label: 'Treatment / prescription', type: 'multiline' },
    { key: 'cost', label: 'Cost (₱)', type: 'number' },
    { key: 'followUp', label: 'Follow-up date', type: 'date', quick: [{ label: '+1 wk', d: 7 }, { label: '+2 wks', d: 14 }, { label: '+1 mo', m: 1 }], quickFrom: 'date' },
    { key: 'images', label: 'Vet card / results / receipt', type: 'images', files: true },
    notes,
  ],
  weights: [
    pet,
    { key: 'date', label: 'Date', type: 'date', default: 'today' },
    { key: 'weight', label: 'Weight (kg)', type: 'number', required: true },
    { key: 'condition', label: 'Body condition', type: 'select', options: ['Underweight', 'Ideal', 'Overweight'] },
    notes,
  ],
  expenses: [
    { ...pet, required: false, allowNone: 'All / shared' },
    { key: 'amount', label: 'Amount (₱)', type: 'number', required: true },
    { key: 'category', label: 'Category', type: 'select', options: EXP_CATS, default: 'Food' },
    { key: 'date', label: 'Date', type: 'date', default: 'today' },
    { key: 'note', label: 'Description', type: 'text', placeholder: 'e.g. 15kg kibble' },
    { key: 'images', label: 'Receipt', type: 'images' },
  ],
  docs: [
    pet,
    { key: 'title', label: 'Title', type: 'text', required: true, placeholder: 'e.g. Vet card (front & back)' },
    { key: 'category', label: 'Category', type: 'select', options: DOC_CATS, default: 'Vet card' },
    { key: 'date', label: 'Date', type: 'date', default: 'today' },
    { key: 'images', label: 'Pages / files', type: 'images', files: true, required: true },
    notes,
  ],
  logs: [
    pet,
    { key: 'type', label: 'Type', type: 'select', options: LOG_TYPES.map((t) => t.key), default: 'Note' },
    { key: 'date', label: 'Date', type: 'date', default: 'today' },
    { key: 'time', label: 'Time (24h)', type: 'time', default: 'now' },
    { key: 'note', label: 'Details', type: 'multiline' },
  ],
  contacts: [
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'role', label: 'Type', type: 'select', options: CONTACT_ROLES, default: 'Vet clinic' },
    { key: 'phone', label: 'Phone', type: 'text', keyboard: 'phone-pad' },
    { key: 'address', label: 'Address', type: 'multiline' },
    { key: 'hours', label: 'Clinic hours', type: 'text' },
    notes,
  ],
  reminders: [
    { ...pet, required: false, allowNone: 'No specific pet' },
    { key: 'title', label: 'What', type: 'text', required: true, placeholder: 'Grooming, buy food, nail trim…' },
    { key: 'date', label: 'Date', type: 'date', default: 'today' },
    { key: 'time', label: 'Time (24h)', type: 'time', default: '09:00' },
    { key: 'repeat', label: 'Repeat', type: 'select', options: REPEATS, default: 'None' },
    notes,
  ],
};
