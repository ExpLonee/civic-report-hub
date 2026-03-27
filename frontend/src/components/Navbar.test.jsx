import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import Navbar from './Navbar';
import { AuthContext } from '../context/AuthContext';

const renderNavbar = (user = null, logout = vi.fn()) => {
  return render(
    <AuthContext.Provider value={{ user, logout }}>
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    </AuthContext.Provider>
  );
};

describe('Navbar Component', () => {
  it('renders login and signup links when unauthenticated', () => {
    renderNavbar(null);
    expect(screen.getByText('Civic Report Hub')).toBeInTheDocument();
    expect(screen.getByText('Log In')).toBeInTheDocument();
    expect(screen.getByText('Sign Up')).toBeInTheDocument();
  });

  it('renders citizen dashboard link for citizens', () => {
    const user = { name: 'John Doe', role: 'citizen' };
    renderNavbar(user);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('citizen')).toBeInTheDocument();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('renders authority dashboard link for authorities', () => {
    const user = { name: 'Officer Jane', role: 'authority' };
    renderNavbar(user);
    expect(screen.getByText('Authority Dashboard')).toBeInTheDocument();
  });

  it('renders admin panel link for superadmins', () => {
    const user = { name: 'Admin User', role: 'superadmin' };
    renderNavbar(user);
    expect(screen.getByText('Admin Panel')).toBeInTheDocument();
  });

  it('calls logout when logout button is clicked', () => {
    const logoutMock = vi.fn();
    const user = { name: 'John Doe', role: 'citizen' };
    renderNavbar(user, logoutMock);
    
    // The logout button has the LogOut icon but no explicit text, we can query by role or title
    const logoutButton = screen.getByTitle('Logout');
    fireEvent.click(logoutButton);
    expect(logoutMock).toHaveBeenCalledTimes(1);
  });
});
