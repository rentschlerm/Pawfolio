import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, ItemRow, Divider } from '../components';
import { useNav } from '../nav';
import { C } from '../theme';

const GROUPS = [
  [
    { to: 'Pets', icon: 'paw', color: C.primary, title: 'My pets', sub: 'Profiles, health records & Pet ID' },
    { to: 'Upcoming', icon: 'calendar', color: C.blue, title: 'Upcoming & calendar', sub: 'Every due date for every pet' },
    { to: 'Expenses', icon: 'wallet', color: C.amber, title: 'Spending tracker', sub: 'Food, vet, grooming — by month, pet & category' },
    { to: 'Contacts', icon: 'call', color: C.teal, title: 'Vets & contacts', sub: 'Clinics, groomers, sitters' },
  ],
  [
    { to: 'Emergency', icon: 'alert-circle', color: C.red, title: 'Emergency', sub: '24/7 vets, medical summary, first aid' },
    { to: 'Toxic', icon: 'nutrition', color: C.green, title: 'Can my pet eat this?', sub: 'Toxic & safe food checker' },
    { to: 'MedGuide', icon: 'medkit', color: C.purple, title: 'Medicine guide', sub: 'What each med does + Rx abbreviations' },
    { to: 'Guides', icon: 'book', color: C.purple, title: 'Care guides', sub: 'Vaccine schedules, deworming, heat safety' },
  ],
  [
    { to: 'Paywall', icon: 'star', color: C.primary, title: 'Pawfolio Pro', sub: 'Unlimited pets & scans, lab history' },
    { to: 'Settings', icon: 'settings', color: C.sub, title: 'Settings & backup', sub: 'Owner info, reminders, export / import' },
  ],
];

export default function MoreScreen() {
  const nav = useNav();
  return (
    <Screen title="More" back={false}>
      {GROUPS.map((g, i) => (
        <Card key={i}>
          {g.map((it, j) => (
            <React.Fragment key={it.to}>
              {j ? <Divider /> : null}
              <ItemRow {...it} onPress={() => nav.push(it.to)} right={<Ionicons name="chevron-forward" size={18} color={C.faint} />} />
            </React.Fragment>
          ))}
        </Card>
      ))}
    </Screen>
  );
}
