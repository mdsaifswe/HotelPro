import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import RoomCard from '../components/rooms/RoomCard';
import StatusBadge from '../components/common/StatusBadge';
import BookingForm from '../components/booking/BookingForm';
import { AuthContext } from '../context/AuthContext';

const renderWithProviders = (ui, authOverrides = {}) => {
  const defaultAuth = {
    user: { _id: 'u1', name: 'Guest User', email: 'guest@example.com', role: 'guest' },
    token: 'mock-token',
    loading: false,
    isAuthenticated: true,
    isAdmin: false,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    updateProfile: vi.fn(),
    refreshUser: vi.fn(),
    ...authOverrides,
  };

  return render(
    <AuthContext.Provider value={defaultAuth}>
      <MemoryRouter>{ui}</MemoryRouter>
    </AuthContext.Provider>
  );
};

describe('HotelPro Frontend Components', () => {
  it('renders RoomCard with room title, price, capacity, and amenities', () => {
    const sampleRoom = {
      _id: 'room1',
      title: 'Executive Sky Suite',
      category: 'Executive',
      description: 'Luxury suite with executive lounge access.',
      price: 310,
      maxGuests: 3,
      amenities: ['High-Speed WiFi', 'Espresso Machine', 'Bathtub'],
      images: ['/room-fallback.svg'],
      isAvailable: true,
    };

    renderWithProviders(<RoomCard room={sampleRoom} />);

    expect(screen.getByText('Executive Sky Suite')).toBeInTheDocument();
    expect(screen.getByText('$310')).toBeInTheDocument();
    expect(screen.getByText(/Up to 3 Guests/i)).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View Details & Book/i })).toHaveAttribute(
      'href',
      '/rooms/room1'
    );
  });

  it('renders StatusBadge labels correctly', () => {
    const { rerender } = render(<StatusBadge status="confirmed" />);
    expect(screen.getByText('Confirmed')).toBeInTheDocument();

    rerender(<StatusBadge status="checked_in" />);
    expect(screen.getByText('Checked In')).toBeInTheDocument();

    rerender(<StatusBadge status="checked_out" />);
    expect(screen.getByText('Checked Out')).toBeInTheDocument();
  });

  it('renders BookingForm with live night and total calculation', () => {
    const room = {
      _id: 'r1',
      title: 'Sea View Room',
      price: 250,
      maxGuests: 2,
      isAvailable: true,
    };

    renderWithProviders(<BookingForm room={room} reservedRanges={[]} />);

    // Default range is 2 nights (tomorrow -> +3 days) => 250 * 2 = $500
    expect(screen.getByText(/\$250 × 2 nights/i)).toBeInTheDocument();
    expect(screen.getAllByText('$500')).toHaveLength(2);
    expect(screen.getByRole('button', { name: /Reserve Now/i })).toBeEnabled();
  });

  it('shows Sign In to Reserve link when unauthenticated', () => {
    const room = {
      _id: 'r2',
      title: 'Standard Room',
      price: 120,
      maxGuests: 2,
      isAvailable: true,
    };

    renderWithProviders(<BookingForm room={room} reservedRanges={[]} />, {
      user: null,
      token: null,
      isAuthenticated: false,
    });

    expect(screen.getByRole('link', { name: /Sign In to Reserve/i })).toHaveAttribute(
      'href',
      '/login'
    );
  });
});
