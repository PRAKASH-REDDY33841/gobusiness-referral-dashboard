export const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
export const isDemoMode = !API_BASE;

const MOCK_REFERRALS = [
  { id: 'REF-1018', name: 'Aarav Mehta', serviceName: 'Cloud Hosting', date: '2026-12-22', profit: 420 },
  { id: 'REF-1017', name: 'Priya Nair', serviceName: 'Payroll Automation', date: '2026-12-18', profit: 650 },
  { id: 'REF-1016', name: 'Rohan Sharma', serviceName: 'CRM Suite', date: '2026-12-14', profit: 520 },
  { id: 'REF-1015', name: 'Ananya Iyer', serviceName: 'GST Billing', date: '2026-12-10', profit: 310 },
  { id: 'REF-1014', name: 'Karthik Reddy', serviceName: 'HR Analytics', date: '2026-12-05', profit: 780 },
  { id: 'REF-1013', name: 'Sneha Patel', serviceName: 'Digital Marketing', date: '2026-11-29', profit: 490 },
  { id: 'REF-1012', name: 'Vikram Rao', serviceName: 'Cloud Hosting', date: '2026-11-24', profit: 540 },
  { id: 'REF-1011', name: 'Divya Menon', serviceName: 'CRM Suite', date: '2026-11-19', profit: 610 },
  { id: 'REF-1010', name: 'Siddharth Joshi', serviceName: 'Payroll Automation', date: '2026-11-12', profit: 720 },
  { id: 'REF-1009', name: 'Meera Krishnan', serviceName: 'GST Billing', date: '2026-11-08', profit: 295 },
  { id: 'REF-1008', name: 'Arjun Verma', serviceName: 'HR Analytics', date: '2026-11-02', profit: 830 },
  { id: 'REF-1007', name: 'Neha Gupta', serviceName: 'Digital Marketing', date: '2026-10-27', profit: 460 },
  { id: 'REF-1006', name: 'Rahul Deshmukh', serviceName: 'Cloud Hosting', date: '2026-10-21', profit: 590 },
  { id: 'REF-1005', name: 'Kavya Subramanian', serviceName: 'CRM Suite', date: '2026-10-15', profit: 440 },
  { id: 'REF-1004', name: 'Nikhil Bansal', serviceName: 'Payroll Automation', date: '2026-10-09', profit: 680 },
  { id: 'REF-1003', name: 'Pooja Kulkarni', serviceName: 'GST Billing', date: '2026-10-03', profit: 350 },
  { id: 'REF-1002', name: 'Aditya Singh', serviceName: 'HR Analytics', date: '2026-09-26', profit: 760 },
  { id: 'REF-1001', name: 'Ishita Das', serviceName: 'Digital Marketing', date: '2026-09-18', profit: 510 },
];

const formatUsd = (amount) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);

export function mockSignIn(email, password) {
  if (!email.trim() || !password.trim()) {
    return {
      ok: false,
      message: 'Please enter both email and password.',
    };
  }
  return {
    ok: true,
    data: {
      token: 'demo-jwt-token',
      user: { email: email.trim() },
    },
  };
}

export function mockGetReferrals({ search = '', sort = 'desc', id = null } = {}) {
  if (id !== null && id !== undefined) {
    const match = MOCK_REFERRALS.find((row) => String(row.id) === String(id));
    return { data: match || null };
  }

  const query = search.trim().toLowerCase();
  const filtered = MOCK_REFERRALS.filter(
    (row) =>
      !query ||
      row.name.toLowerCase().includes(query) ||
      row.serviceName.toLowerCase().includes(query)
  );

  const sorted = [...filtered].sort((a, b) => {
    const cmp = a.date.localeCompare(b.date);
    return sort === 'asc' ? cmp : -cmp;
  });

  const totalProfit = MOCK_REFERRALS.reduce((sum, r) => sum + r.profit, 0);
  const avgProfit = Math.round(totalProfit / MOCK_REFERRALS.length);
  const activeCount = Math.round(MOCK_REFERRALS.length * 0.78);
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://gobusiness-demo.vercel.app';

  return {
    data: {
      metrics: [
        { id: 'total-referrals', label: 'Total Referrals', value: MOCK_REFERRALS.length },
        { id: 'active-referrals', label: 'Active Referrals', value: activeCount },
        { id: 'total-earnings', label: 'Total Earnings', value: formatUsd(totalProfit) },
        { id: 'avg-profit', label: 'Avg. Profit / Referral', value: formatUsd(avgProfit) },
      ],
      serviceSummary: {
        service: 'All Partner Services',
        yourReferrals: MOCK_REFERRALS.length,
        activeReferrals: activeCount,
        totalRefEarnings: formatUsd(totalProfit),
      },
      referral: {
        link: `${origin}/login?ref=GOBIZ2026`,
        code: 'GOBIZ2026',
      },
      referrals: sorted,
    },
  };
}
