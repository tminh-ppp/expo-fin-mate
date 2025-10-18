import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import API_CLIENT from '@/services/api-client';
import { Routes } from '@/services/api/routes/routes';
import { _queryClient } from '@/context/QueryProvider';

// Types for user profile operations
interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  age?: number;
  gender?: string;
  birthday?: string;
  avatar?: string;
}

interface UpdateUserData {
  fullName?: string;
  age?: number;
  gender?: string | null;
  birthday?: string;
  avatar?: any; // File for multipart/form-data
}

// Types for notification filters
interface NotificationFilters {
  isRead?: boolean;
}

export function useUser() {
  const { token } = useAuthStore();

  // ✅ Query to get user profile
  const getUserProfileQuery = useQuery({
    queryKey: ['user', 'profile'],
    queryFn: async (): Promise<UserProfile> => {
      const response = await API_CLIENT.get(Routes.users.getMe);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // ✅ Mutation for update user profile
  const updateUserProfileMutation = useMutation({
    mutationFn: async (userData: UpdateUserData) => {
      const formData = new FormData();

      // Add text fields
      if (userData.fullName) formData.append('fullName', userData.fullName);
      if (userData.age) formData.append('age', userData.age.toString());
      if (userData.gender) formData.append('gender', userData.gender);
      if (userData.birthday) formData.append('birthday', userData.birthday);

      // Add file if present
      if (userData.avatar) {
        // Handle React Native file object format
        const avatarFile = userData.avatar as any;
        if (avatarFile.uri) {
          formData.append('avatar', {
            uri: avatarFile.uri,
            name: avatarFile.name || 'avatar.jpg',
            type: avatarFile.type || 'image/jpeg',
          } as any);
        } else {
          formData.append('avatar', userData.avatar);
        }
      }

      console.log(formData, '---formData');

      const response = await API_CLIENT.patch(Routes.users.update, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    onSuccess: async () => {
      // Invalidate and refetch user profile
      await _queryClient.invalidateQueries({ queryKey: ['user', 'profile'] });

      // Refetch user profile and update auth store
      try {
        const updatedProfile = await _queryClient.fetchQuery({
          queryKey: ['user', 'profile'],
          queryFn: async (): Promise<UserProfile> => {
            const response = await API_CLIENT.get(Routes.users.getMe);
            return response.data;
          },
        });

        // Update auth store with new user data
        const { setUser } = useAuthStore.getState();
        setUser({
          id: updatedProfile.id,
          name: updatedProfile.fullName || '',
          email: updatedProfile.email,
          password: '', // Not updating password
          age: updatedProfile.age || 0,
          avatar: updatedProfile.avatar || '',
          createdAt: new Date(),
          updatedAt: new Date(),
          fullName: updatedProfile.fullName,
        });
      } catch (error) {
        console.error('Error refetching user profile:', error);
      }
    },
    onError: (error: any) => {
      console.error('Update user profile error:', error);
    },
  });

  // ✅ Query to get notifications with optional isRead filter
  const notificationsQuery = (filters?: NotificationFilters) =>
    useQuery({
      queryKey: ['notifications', filters],
      queryFn: async () => {
        const response = await API_CLIENT.get(Routes.notifications.getAll, {
          params: filters,
        });
        return response.data;
      },
      enabled: !!token,
      staleTime: 1000 * 60 * 5,
    });

  return {
    // User Profile
    getUserProfileQuery,
    updateUserProfileMutation,

    // Notifications
    notificationsQuery,
  };
}
