import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MemberForm from '@/components/MemberForm';

const packages = [{ _id: 'pkg-1', name: 'Premium' }];

const member = {
  name: 'Asha',
  email: 'asha@example.com',
  phone: '+91 98765 43210',
  address: '12 Main Street',
  emergencyContact: 'Ravi 9876543210',
  packageId: 'pkg-1',
  status: 'active',
};

describe('MemberForm', () => {
  it('shows validation errors and focuses the first invalid field', async () => {
    const onSubmit = jest.fn();
    render(<MemberForm packages={packages} onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole('button', { name: 'Add Member' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Name is required')).toBeInTheDocument();
    expect(screen.getByLabelText('Full Name')).toHaveFocus();
    expect(screen.getByLabelText('Full Name')).toHaveAccessibleDescription('Name is required');
  });

  it('submits valid data and does not allow changing the login email', async () => {
    const onSubmit = jest.fn();
    render(<MemberForm packages={packages} initialData={member} onSubmit={onSubmit} />);

    expect(screen.getByLabelText('Email')).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Update Member' }));

    expect(onSubmit).toHaveBeenCalledWith(member);
  });

  it('shows the error when saving fails', async () => {
    const onSubmit = jest.fn().mockRejectedValue(new Error('A user with this email already exists'));
    render(<MemberForm packages={packages} initialData={member} onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole('button', { name: 'Update Member' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'A user with this email already exists'
    );
  });
});
