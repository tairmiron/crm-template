/** Invented data only. The names, phones and sums do not belong to anybody. Delete this file when a server is connected. */
const day = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toLocaleDateString('en-CA');
};
const NAMES = ['נועה לדוגמה', 'איתי לדוגמה', 'מאיה לדוגמה', 'עומר לדוגמה', 'שירה לדוגמה', 'דניאל לדוגמה', 'יעל לדוגמה', 'אורי לדוגמה', 'תמר לדוגמה', 'גיא לדוגמה', 'רוני לדוגמה', 'ליאור לדוגמה'];
const pick = (list, i) => list[i % list.length];
const many = (count, make) => Array.from({ length: count }, (_, i) => make(i));
const phone = (i) => `050-000-${String(1000 + i).slice(-4)}`;

export const demo = {
  leads: many(34, (i) => ({
    id: `lead-${i}`, name: `${pick(NAMES, i)} ${i + 1}`, phone: phone(i), email: `lead${i + 1}@example.com`,
    source: pick(['אתר', 'אינסטגרם', 'המלצה', 'טלפון'], i), status: pick(['new', 'contact', 'meeting', 'new', 'lost'], i), createdAt: day(-i), notes: '',
  })),
  clients: many(47, (i) => ({
    id: `client-${i}`, name: `${pick(NAMES, i + 5)} ${i + 1}`, phone: phone(200 + i), email: `client${i + 1}@example.com`,
    service: pick(['ליווי חודשי', 'חבילה מורחבת', 'פגישה בודדת'], i), status: pick(['active', 'active', 'waiting', 'active', 'ended'], i),
    startDate: day(-20 - i * 6), monthly: pick([450, 690, 320], i), receivesMessages: true, notes: '',
  })),
  payments: many(28, (i) => ({
    id: `pay-${i}`, name: `${pick(NAMES, i + 5)} ${i + 1}`, amount: pick([450, 690, 320], i), method: pick(['אשראי', 'העברה', 'מזומן'], i),
    status: pick(['paid', 'open', 'paid', 'late'], i), dueAt: day(8 - i * 2),
  })),
  expenses: many(16, (i) => ({
    id: `exp-${i}`, name: pick(['שכירות משרד', 'פרסום', 'מנוי תוכנה', 'ציוד משרדי'], i), kind: pick(['שכירות', 'שיווק', 'תוכנה', 'ציוד'], i),
    amount: pick([3200, 850, 190, 420], i), status: pick(['paid', 'paid', 'open'], i), paidAt: day(-i * 5),
  })),
  messages: many(9, (i) => ({
    id: `msg-${i}`, name: pick(['תזכורת לפגישה', 'עדכון חודשי', 'ברוכים הבאים'], i), audience: pick(['לקוחות פעילים', 'כולם', 'לידים'], i),
    status: pick(['sent', 'planned', 'draft'], i), sendAt: day(3 - i), text: 'תוכן לדוגמה',
  })),
  automations: [
    { id: 'auto-1', name: 'תזכורת לתור', when: 'יום לפני התור', then: 'שליחת הודעה ללקוח', status: 'on' },
    { id: 'auto-2', name: 'ליד חדש', when: 'כשנכנס ליד', then: 'פתיחת משימה לצוות', status: 'on' },
    { id: 'auto-3', name: 'תשלום באיחור', when: 'שלושה ימים אחרי המועד', then: 'משימה לבירור', status: 'off' },
  ],
  appointments: many(18, (i) => ({
    id: `app-${i}`, name: `${pick(NAMES, i)} ${i + 1}`, date: day(-3 + (i % 9)), time: pick(['09:00', '10:30', '12:00', '15:00', '17:30'], i),
    kind: pick(['פגישת היכרות', 'פגישת מעקב'], i), status: i % 7 === 6 ? 'cancelled' : 'planned',
  })),
  tasks: many(13, (i) => ({
    id: `task-${i}`, name: pick(['לחזור ללקוח', 'לשלוח הצעת מחיר', 'לקבוע פגישת מעקב', 'לבדוק תשלום פתוח'], i), person: `${pick(NAMES, i)} ${i + 1}`,
    status: i > 10 ? 'done' : 'open', dueAt: day((i % 5) - 1),
  })),
  dashboard: {
    numbers: [['לקוחות פעילים', 29], ['לידים החודש', 34], ['הכנסות החודש', '₪14,200'], ['פתוח לתשלום', '₪3,480']],
    income: [['אוגוסט', 9800], ['ספטמבר', 11200], ['אוקטובר', 10400], ['נובמבר', 12900], ['דצמבר', 14200]],
    sources: [['אתר', 12], ['אינסטגרם', 10], ['המלצה', 8], ['טלפון', 4]],
  },
  settings: { businessName: 'שם העסק', phone: '', email: '', messagesOn: false, team: [{ name: 'משתמש לדוגמה', role: 'בעלים' }, { name: 'איש צוות לדוגמה', role: 'צוות' }] },
};
