import { Share } from 'react-native';
import { ageText, fmtDate } from './utils';

export function petSummary(state, pet) {
  const meds = state.meds.filter((m) => m.petId === pet.id && m.active !== false).map((m) => `${m.name}${m.dose ? ' (' + m.dose + ')' : ''}`);
  const vax = state.vaccines.filter((v) => v.petId === pet.id).sort((a, b) => (b.dateGiven || '').localeCompare(a.dateGiven || ''));
  const rabies = vax.find((v) => /rabies/i.test(v.name || ''));
  const lastW = state.weights.filter((w) => w.petId === pet.id).sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0];
  const vet = state.contacts.find((c) => c.role === 'Vet clinic');
  const { ownerName, ownerPhone } = state.settings;
  const L = [];
  L.push(`🐾 PET ID — ${pet.name}`);
  L.push([pet.species, pet.breed, pet.sex, ageText(pet.birthday)].filter(Boolean).join(' · '));
  if (pet.color) L.push(`Color/markings: ${pet.color}`);
  if (pet.birthday) L.push(`Birthday: ${fmtDate(pet.birthday)}`);
  if (pet.neutered) L.push('Spayed/neutered: Yes');
  if (lastW) L.push(`Weight: ${lastW.weight} kg (${fmtDate(lastW.date)})`);
  if (pet.microchip) L.push(`Microchip: ${pet.microchip}`);
  if (pet.license) L.push(`Registration: ${pet.license}`);
  L.push('');
  L.push(`Allergies: ${pet.allergies || 'None known'}`);
  if (pet.conditions) L.push(`Conditions: ${pet.conditions}`);
  if (pet.bloodType) L.push(`Blood type: ${pet.bloodType}`);
  if (meds.length) L.push(`Current meds: ${meds.join(', ')}`);
  if (rabies) L.push(`Anti-rabies: ${fmtDate(rabies.dateGiven)}${rabies.nextDue ? ' (next ' + fmtDate(rabies.nextDue) + ')' : ''}`);
  if (vax.length) L.push(`Vaccines: ${[...new Set(vax.map((v) => v.name))].join(', ')}`);
  if (pet.food || pet.feeding) L.push(`Diet: ${[pet.food, pet.feeding].filter(Boolean).join(' — ')}`);
  L.push('');
  if (ownerName || ownerPhone) L.push(`Owner: ${[ownerName, ownerPhone].filter(Boolean).join(' — ')}`);
  if (vet) L.push(`Vet: ${vet.name}${vet.phone ? ' — ' + vet.phone : ''}`);
  return L.join('\n');
}

export function sharePetId(state, pet) {
  return Share.share({ message: petSummary(state, pet) });
}

export function shareLostPet(state, pet, lastSeen) {
  const { ownerName, ownerPhone } = state.settings;
  const msg = [
    `🚨 LOST ${String(pet.species || 'pet').toUpperCase()} 🚨`,
    `Have you seen ${pet.name}?`,
    [pet.breed, pet.sex, pet.color, ageText(pet.birthday)].filter(Boolean).join(' · '),
    lastSeen ? `Last seen: ${lastSeen}` : 'Last seen: ______',
    pet.microchip ? `Microchipped: ${pet.microchip}` : '',
    pet.conditions || pet.allergies ? `⚠️ Health needs: ${[pet.conditions, pet.allergies].filter(Boolean).join('; ')}` : '',
    '',
    `Please contact ${ownerName || 'the owner'}${ownerPhone ? ': ' + ownerPhone : ''}`,
    'Please share! 🙏',
  ].filter((x) => x !== '').join('\n');
  return Share.share({ message: msg });
}
