/**
 * What each list shows. No code is needed to change a list: edit the definition.
 *
 * resource  the name in the api (GET /{resource}, see docs/API.md)
 * tabs      [{ value, label }] filter by the field `status`
 * columns   [{ field, label, type }]
 * fields    the form of a new row and of an edit: [{ field, label, type, options, required }]
 * type      text | tel | email | date | money | number | textarea | select | check | status
 * opens     true: a click on the name opens the card of the person
 */
const STATUS = {
  lead: [
    { value: 'new', label: 'חדש' }, { value: 'contact', label: 'בטיפול' },
    { value: 'meeting', label: 'נקבעה פגישה' }, { value: 'lost', label: 'לא ממשיך' },
  ],
  client: [{ value: 'active', label: 'פעיל' }, { value: 'waiting', label: 'ממתין' }, { value: 'ended', label: 'סיים' }],
  payment: [{ value: 'open', label: 'ממתין לתשלום' }, { value: 'paid', label: 'שולם' }, { value: 'late', label: 'באיחור' }],
  expense: [{ value: 'open', label: 'לא שולם' }, { value: 'paid', label: 'שולם' }],
  message: [{ value: 'draft', label: 'טיוטה' }, { value: 'planned', label: 'מתוזמן' }, { value: 'sent', label: 'נשלח' }],
  automation: [{ value: 'on', label: 'פעיל' }, { value: 'off', label: 'כבוי' }],
  appointment: [{ value: 'planned', label: 'נקבע' }, { value: 'done', label: 'התקיים' }, { value: 'cancelled', label: 'בוטל' }],
};
const SOURCES = ['אתר', 'אינסטגרם', 'המלצה', 'טלפון'].map((label) => ({ value: label, label }));
const EXPENSE_KINDS = ['שכירות', 'שיווק', 'תוכנה', 'ציוד', 'אחר'].map((label) => ({ value: label, label }));

export const leads = {
  resource: 'leads', title: 'לידים', subtitle: 'פניות חדשות ומעקב אחרי כל שלב.', one: 'ליד', newLabel: 'ליד חדש', opens: true,
  tabs: STATUS.lead,
  columns: [
    { field: 'name', label: 'שם' }, { field: 'phone', label: 'טלפון', type: 'tel' }, { field: 'status', label: 'שלב', type: 'status' },
    { field: 'source', label: 'מקור' }, { field: 'createdAt', label: 'נכנס', type: 'date' },
  ],
  fields: [
    { field: 'name', label: 'שם מלא', required: true }, { field: 'phone', label: 'טלפון', type: 'tel', required: true },
    { field: 'email', label: 'מייל', type: 'email' }, { field: 'source', label: 'מקור הגעה', type: 'select', options: SOURCES },
    { field: 'status', label: 'שלב', type: 'select', options: STATUS.lead }, { field: 'followUpAt', label: 'מתי לטפל', type: 'date' },
    { field: 'notes', label: 'הערות', type: 'textarea' },
  ],
};

export const clients = {
  resource: 'clients', title: 'לקוחות', subtitle: 'כל הלקוחות במקום אחד.', one: 'לקוח', newLabel: 'לקוח חדש', opens: true,
  tabs: STATUS.client,
  columns: [
    { field: 'name', label: 'שם' }, { field: 'phone', label: 'טלפון', type: 'tel' }, { field: 'status', label: 'סטטוס', type: 'status' },
    { field: 'service', label: 'שירות' }, { field: 'startDate', label: 'התחלה', type: 'date' }, { field: 'monthly', label: 'תשלום חודשי', type: 'money' },
  ],
  fields: [
    { field: 'name', label: 'שם מלא', required: true }, { field: 'phone', label: 'טלפון', type: 'tel', required: true },
    { field: 'email', label: 'מייל', type: 'email' }, { field: 'status', label: 'סטטוס', type: 'select', options: STATUS.client },
    { field: 'service', label: 'שירות' }, { field: 'startDate', label: 'תאריך התחלה', type: 'date' },
    { field: 'monthly', label: 'תשלום חודשי', type: 'money' }, { field: 'receivesMessages', label: 'מקבל הודעות', type: 'check' },
    { field: 'notes', label: 'הערות', type: 'textarea' },
  ],
};

export const payments = {
  resource: 'payments', title: 'תשלומים', subtitle: 'מה שולם, מה פתוח ומה באיחור.', one: 'תשלום', newLabel: 'רישום תשלום',
  tabs: STATUS.payment,
  columns: [
    { field: 'name', label: 'לקוח' }, { field: 'amount', label: 'סכום', type: 'money' }, { field: 'status', label: 'מצב', type: 'status' },
    { field: 'method', label: 'אמצעי' }, { field: 'dueAt', label: 'לתשלום עד', type: 'date' },
  ],
  fields: [
    { field: 'name', label: 'לקוח', required: true }, { field: 'amount', label: 'סכום', type: 'money', required: true },
    { field: 'method', label: 'אמצעי תשלום', type: 'select', options: ['אשראי', 'העברה', 'מזומן'].map((label) => ({ value: label, label })) },
    { field: 'status', label: 'מצב', type: 'select', options: STATUS.payment }, { field: 'dueAt', label: 'לתשלום עד', type: 'date' },
  ],
};

export const expenses = {
  resource: 'expenses', title: 'הוצאות', subtitle: 'הוצאות העסק לפי סוג ותאריך.', one: 'הוצאה', newLabel: 'הוצאה חדשה',
  tabs: STATUS.expense,
  columns: [
    { field: 'name', label: 'תיאור' }, { field: 'kind', label: 'סוג' }, { field: 'amount', label: 'סכום', type: 'money' },
    { field: 'status', label: 'מצב', type: 'status' }, { field: 'paidAt', label: 'תאריך', type: 'date' },
  ],
  fields: [
    { field: 'name', label: 'תיאור', required: true }, { field: 'kind', label: 'סוג', type: 'select', options: EXPENSE_KINDS },
    { field: 'amount', label: 'סכום', type: 'money', required: true }, { field: 'status', label: 'מצב', type: 'select', options: STATUS.expense },
    { field: 'paidAt', label: 'תאריך', type: 'date' },
  ],
};

export const messages = {
  resource: 'messages', title: 'הודעות', subtitle: 'הודעות ללקוחות: טיוטות, מתוזמנות ונשלחו.', one: 'הודעה', newLabel: 'הודעה חדשה',
  tabs: STATUS.message,
  columns: [
    { field: 'name', label: 'כותרת' }, { field: 'audience', label: 'למי' }, { field: 'status', label: 'מצב', type: 'status' },
    { field: 'sendAt', label: 'מועד', type: 'date' },
  ],
  fields: [
    { field: 'name', label: 'כותרת', required: true },
    { field: 'audience', label: 'למי', type: 'select', options: ['לקוחות פעילים', 'לידים', 'כולם'].map((label) => ({ value: label, label })) },
    { field: 'sendAt', label: 'מועד שליחה', type: 'date' }, { field: 'text', label: 'תוכן ההודעה', type: 'textarea', required: true },
  ],
};

export const automations = {
  resource: 'automations', title: 'אוטומציות', subtitle: 'פעולות שהמערכת עושה לבד.', one: 'אוטומציה', newLabel: 'אוטומציה חדשה',
  tabs: STATUS.automation,
  columns: [
    { field: 'name', label: 'שם' }, { field: 'when', label: 'מתי' }, { field: 'then', label: 'מה קורה' }, { field: 'status', label: 'מצב', type: 'status' },
  ],
  fields: [
    { field: 'name', label: 'שם', required: true }, { field: 'when', label: 'מתי זה קורה', required: true },
    { field: 'then', label: 'מה המערכת עושה', required: true }, { field: 'status', label: 'מצב', type: 'select', options: STATUS.automation },
  ],
};

export const appointments = {
  resource: 'appointments', title: 'יומן', subtitle: 'התורים של השבוע.', one: 'תור', newLabel: 'תור חדש',
  tabs: STATUS.appointment, columns: [],
  fields: [
    { field: 'name', label: 'לקוח', required: true }, { field: 'date', label: 'תאריך', type: 'date', required: true },
    { field: 'time', label: 'שעה', type: 'time', required: true }, { field: 'kind', label: 'סוג פגישה' },
    { field: 'status', label: 'מצב', type: 'select', options: STATUS.appointment },
  ],
};

export const statusLabel = (list, value) => list.tabs.find((tab) => tab.value === value)?.label || value || '';
