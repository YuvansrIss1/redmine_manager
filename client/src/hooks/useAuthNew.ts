import { useQuery } from "@tanstack/react-query";

interface User {
  id: number;
  email: string;
  fullName: string;
  role: string;
}

export function useAuthNew() {
  const { data: user, isLoading, error, refetch } = useQuery<{ user: User }>({
    queryKey: ['/api/auth/me'],
    queryFn: async () => {
      const response = await fetch('/api/auth/me', {
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Not authenticated');
      }
      
      return response.json();
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Invalidate the auth query to clear user data
      refetch();
      // Redirect to login page
      window.location.href = '/login';
    }
  };

  return {
    user: user?.user,
    isLoading,
    isAuthenticated: !!user?.user,
    isAdmin: user?.user?.role === 'admin',
    isManager: user?.user?.role === 'manager' || user?.user?.role === 'admin',
    error,
    logout,
  };
}