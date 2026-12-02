export function formatINR(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export function formatMT(mt) {
  if (mt === null || mt === undefined) return '0 MT';
  return `${Number(mt).toLocaleString('en-IN', { maximumFractionDigits: 2 })} MT`;
}

export const CATEGORY_LABELS = {
  CAT_I_RIGID: 'Cat I · Rigid Packaging',
  CAT_II_FLEXIBLE: 'Cat II · Flexible Film',
  CAT_III_MLP: 'Cat III · Multi-Layer (MLP)',
  CAT_IV_COMPOSTABLE: 'Cat IV · Compostable',
};

export function getRoleHomeRoute(role) {
  switch (role) {
    case 'ADMIN':
      return '/admin/overview';
    case 'VENDOR':
      return '/vendor/dashboard';
    case 'MANUFACTURER':
      return '/manufacturer/dashboard';
    case 'RECYCLER':
      return '/recycler/dashboard';
    default:
      return '/login';
  }
}
