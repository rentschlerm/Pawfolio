// Free vs Pro limits. Change numbers here to tune the business model.
// Billing is not wired yet: plug RevenueCat (react-native-purchases) into `purchasePro` / `restorePro`.
import { today } from './utils';

export const FREE_LIMITS = {
  pets: 1,
  scansPerMonth: 3,
};

export const PRICES = {
  monthly: '₱79 / month',
  yearly: '₱399 / year',
  lifetime: '₱899 once',
};

export const PRO_FEATURES = [
  { icon: 'paw', title: 'Unlimited pets', sub: `Free plan: up to ${FREE_LIMITS.pets}` },
  { icon: 'scan', title: 'Unlimited smart scans', sub: `Vet cards, lab results & prescriptions (free: ${FREE_LIMITS.scansPerMonth}/month)` },
  { icon: 'trending-up', title: 'Lab result history', sub: 'See how each value changed since the last test' },
  { icon: 'heart', title: 'Support an indie Filipino dev', sub: 'Keeps the app ad-free' },
];

export const isPro = (state) => !!state.settings.pro;

const monthKey = () => today().slice(0, 7);
export const scansUsed = (state) => (state.settings.scanMonth === monthKey() ? state.settings.scanCount || 0 : 0);
export const scansLeft = (state) => (isPro(state) ? Infinity : Math.max(0, FREE_LIMITS.scansPerMonth - scansUsed(state)));
export const canScan = (state) => scansLeft(state) > 0;
export const countScan = (store) =>
  store.updateSettings({ scanMonth: monthKey(), scanCount: scansUsed(store.state) + 1 });

export const canAddPet = (state) => isPro(state) || state.pets.length < FREE_LIMITS.pets;

// TODO: replace with RevenueCat: Purchases.purchasePackage(...) then check entitlement "pro".
export async function purchasePro(store, plan) {
  throw new Error('In-app purchases are not connected yet.');
}
export async function restorePro(store) {
  throw new Error('In-app purchases are not connected yet.');
}
