import {
  formatCurrency,
  formatDate,
  formatDueDate,
  formatDuration,
  formatLabel,
  getBillStatus,
  getMemberId,
  getMemberName,
  toCsv,
  toCsvCell,
} from '@/lib/format';

describe('getBillStatus', () => {
  const now = new Date(2025, 1, 15, 12); // 15 Feb 2025, local time

  it('keeps a pending bill pending until its due date has passed', () => {
    expect(getBillStatus({ status: 'pending', dueDate: '2025-02-15T00:00:00.000Z' }, now)).toBe('pending');
    expect(getBillStatus({ status: 'pending', dueDate: '2025-02-16T00:00:00.000Z' }, now)).toBe('pending');
  });

  it('reports a pending bill as overdue after its due date', () => {
    expect(getBillStatus({ status: 'pending', dueDate: '2025-02-14T00:00:00.000Z' }, now)).toBe('overdue');
  });

  it('never changes a paid bill', () => {
    expect(getBillStatus({ status: 'paid', dueDate: '2020-01-01' }, now)).toBe('paid');
  });
});

describe('formatting', () => {
  it('formats currency with two decimals', () => {
    expect(formatCurrency(1500)).toBe('$1,500.00');
    expect(formatCurrency(undefined)).toBe('$0.00');
  });

  it('shows due dates as the calendar day that was picked', () => {
    expect(formatDueDate('2025-02-15T00:00:00.000Z')).toBe('Feb 15, 2025');
  });

  it('handles missing and invalid dates', () => {
    expect(formatDate(undefined)).toBe('N/A');
    expect(formatDate('not a date')).toBe('N/A');
  });

  it('formats enum values and durations', () => {
    expect(formatLabel('bank_transfer')).toBe('Bank Transfer');
    expect(formatLabel('upi')).toBe('UPI');
    expect(formatLabel(undefined)).toBe('N/A');
    expect(formatDuration(1, 'months')).toBe('1 month');
    expect(formatDuration(6, 'months')).toBe('6 months');
  });
});

describe('bill members', () => {
  it('reads populated, plain and deleted members', () => {
    expect(getMemberName({ name: 'Asha' })).toBe('Asha');
    expect(getMemberId({ _id: 'abc' })).toBe('abc');
    expect(getMemberId('abc')).toBe('abc');
    expect(getMemberName(null)).toBe('Deleted member');
    expect(getMemberId(null)).toBe('N/A');
  });
});

describe('CSV export', () => {
  it('escapes quotes and keeps commas inside a cell', () => {
    expect(toCsvCell('6" bar, steel')).toBe('"6"" bar, steel"');
  });

  it('neutralises formulas but keeps phone numbers', () => {
    expect(toCsvCell('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"');
    expect(toCsvCell('+91 98765 43210')).toBe('"+91 98765 43210"');
  });

  it('joins the header and rows', () => {
    expect(toCsv(['A', 'B'], [[1, 'two']])).toBe('"A","B"\r\n"1","two"');
  });
});
