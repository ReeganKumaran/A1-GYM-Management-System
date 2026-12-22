import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminBills from '@/app/admin/bills/page';
import AdminReports from '@/app/admin/reports/page';
import MemberBills from '@/app/member/bills/page';
import MemberDashboard from '@/app/member/dashboard/page';
import UserSearch from '@/app/user/search/page';

jest.mock('next-auth/react', () => ({
  useSession: () => ({ data: { user: { name: 'Asha', role: 'member' } }, status: 'authenticated' }),
  signOut: jest.fn(),
}));

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => '/member/dashboard',
}));

// Responses in the exact shape the API returns: references are populated.
const member = {
  _id: 'member-1',
  name: 'Asha',
  email: 'asha@example.com',
  phone: '9876543210',
  packageId: { _id: 'pkg-1', name: 'Premium' },
  joinDate: '2025-01-01T00:00:00.000Z',
  status: 'active',
};
const bill = {
  _id: 'bill-1',
  memberId: member,
  amount: 1500,
  date: '2025-01-15T10:00:00.000Z',
  dueDate: '2025-02-15T00:00:00.000Z',
  description: 'Monthly fee',
  status: 'pending',
  paymentMethod: 'bank_transfer',
};
const responses: Record<string, unknown> = {
  '/api/members': [member],
  '/api/bills': [bill],
  '/api/packages': [
    { _id: 'pkg-1', name: 'Premium', price: 99, duration: 1, durationUnit: 'months', features: ['Pool'] },
    { _id: 'pkg-2', name: 'Retired', price: 10, duration: 7, durationUnit: 'days', features: [], isActive: false },
  ],
  '/api/supplements': [],
  '/api/diet': [
    {
      _id: 'diet-1',
      title: 'Cutting plan',
      category: 'weight_loss',
      totalCalories: 1800,
      meals: [{ name: 'Breakfast', time: '8:00 AM', items: ['Oats', 'Eggs'], calories: 450 }],
    },
  ],
  '/api/reports?type=members': [
    { ...member, id: 'member-1', package: 'Premium' },
  ],
  '/api/reports?type=bills': [
    { ...bill, id: 'bill-1', memberName: 'Asha' },
  ],
};

const fetchMock = jest.fn();

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(async (url: string, options?: RequestInit) => ({
    ok: true,
    status: 200,
    json: async () =>
      options?.method === 'PUT' ? { ...bill, status: 'paid' } : responses[url],
  }));
  global.fetch = fetchMock;
});

describe('member pages', () => {
  it('shows bills whose member is populated, with overdue ones flagged', async () => {
    render(<MemberBills />);

    expect(await screen.findByText('Monthly fee')).toBeInTheDocument();
    expect(screen.getByText('member-1')).toBeInTheDocument();
    expect(screen.getByText('Bank Transfer')).toBeInTheDocument();
    expect(screen.getByText('Overdue', { selector: 'span' })).toBeInTheDocument();
  });

  it('shows the package name on the dashboard', async () => {
    render(<MemberDashboard />);

    expect(await screen.findByText('Premium')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('1 overdue bill');
  });

  it('shows the server message and a retry button when loading fails', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ error: 'Failed to fetch bills' }),
    });
    render(<MemberBills />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to fetch bills');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});

describe('user search', () => {
  it('lists active packages and renders diet plan meals', async () => {
    render(<UserSearch />);

    expect(await screen.findByText('Premium')).toBeInTheDocument();
    expect(screen.getByText('/ 1 month')).toBeInTheDocument();
    expect(screen.queryByText('Retired')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /Diet Plans/ }));

    expect(screen.getByText('1800 kcal')).toBeInTheDocument();
    expect(screen.getByText('Oats, Eggs')).toBeInTheDocument();
  });
});

describe('admin pages', () => {
  it('marks a bill as paid', async () => {
    render(<AdminBills />);

    await userEvent.click(
      await screen.findByRole('button', { name: 'Mark Monthly fee for Asha as paid' })
    );

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/bills?id=bill-1',
      expect.objectContaining({ method: 'PUT', body: JSON.stringify({ status: 'paid' }) })
    );
    expect(await screen.findByRole('status')).toHaveTextContent('Bill for Asha marked as paid.');
  });

  it('shows package and member names in reports', async () => {
    render(<AdminReports />);

    expect(await screen.findByRole('cell', { name: 'Premium' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /Bills Report/ }));

    expect(screen.getByRole('cell', { name: 'Asha' })).toBeInTheDocument();
  });
});
