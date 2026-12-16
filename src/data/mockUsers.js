/**
 * Mock user accounts for Frontend Demo Authentication (Module 2).
 *
 * SECURITY NOTE:
 * Real passwords are NEVER stored in mock data or localStorage.
 * In Phase 15 (Backend Security), authentication will verify bcrypt-hashed
 * passwords on the server and issue signed JWTs.
 */
export const MOCK_USERS = [
  {
    id: 'user-buyer-1',
    fullName: 'Aarav Sharma',
    email: 'buyer@melora.demo',
    phone: '+91 98765 43210',
    role: 'buyer',
    status: 'active',
    location: 'Campus Hostels, Block C',
    isDemoAccount: true,
  },
  {
    id: 'user-seller-1',
    fullName: 'Ananya Nair',
    email: 'seller@melora.demo',
    phone: '+91 98201 11442',
    role: 'seller',
    sellerId: 'seller-1',
    businessName: 'Clay & Copper Studio',
    status: 'active',
    location: 'Campus Craft Hub, Block B',
    isDemoAccount: true,
  },
  {
    id: 'user-admin-1',
    fullName: 'MELORA Coordinator',
    email: 'admin@melora.demo',
    phone: '+91 98000 00001',
    role: 'admin',
    status: 'active',
    location: 'MELORA Administration',
    isDemoAccount: true,
  },
];
