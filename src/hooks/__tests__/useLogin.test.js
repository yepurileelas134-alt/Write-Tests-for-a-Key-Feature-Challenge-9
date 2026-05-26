import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useLogin } from '../useLogin';
import { loginUser } from '../../api/auth';
import { useNavigate } from 'react-router-dom';

// Mock dependencies
vi.mock('../../api/auth', () => ({
  loginUser: vi.fn(),
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

describe('useLogin Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('initializes with default values', () => {
    const { result } = renderHook(() => useLogin());

    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBe(null);
    expect(typeof result.current.handleLogin).toBe('function');
  });

  it('should handle successful login', async () => {
    const mockUser = { id: 1, name: 'Admin', email: 'admin@test.com' };
    loginUser.mockResolvedValueOnce({ user: mockUser });

    const { result } = renderHook(() => useLogin());

    await act(async () => {
      await result.current.handleLogin({ email: 'admin@test.com', password: 'password123' });
    });

    expect(loginUser).toHaveBeenCalledWith({ email: 'admin@test.com', password: 'password123' });
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBe(null);
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { state: { user: mockUser } });
  });

  it('should handle failed login', async () => {
    const mockError = new Error('Invalid credentials');
    loginUser.mockRejectedValueOnce(mockError);

    const { result } = renderHook(() => useLogin());

    await act(async () => {
      await result.current.handleLogin({ email: 'wrong@test.com', password: 'wrongpassword' });
    });

    expect(loginUser).toHaveBeenCalledWith({ email: 'wrong@test.com', password: 'wrongpassword' });
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBe('Invalid credentials');
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
