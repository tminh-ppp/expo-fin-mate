import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import API_CLIENT from '@/services/api-client';
import { AuthRoutes } from '@/services/api/routes/auth-routes';
import { _queryClient } from '@/context/QueryProvider';
import { useRouter } from 'expo-router';
import { ERouteTable } from '@/constants/route-table';
import { useToast } from '@/components/ToastNotify/ToastContext';

export function useAuth() {
  const { setUser, signOut, setToken, token } = useAuthStore();
  const router = useRouter();
  const { showToast } = useToast();

  // ✅ Mutation for send OTP sign in
  const sendOtpSignInMutation = useMutation({
    mutationFn: async ({ email }: { email: string }) => {
      const response = await API_CLIENT.post(AuthRoutes.auth.signIn, {
        email,
      });
      return response.data;
    },
    onSuccess: (data: { message: string; userId: string }) => {
      // Store userId for verification step
      return data;
    },
    onError: () => {
      showToast('Tài khoản của bạn chưa đăng ký!', 'error');
      router.push(ERouteTable.SIGIN_UP);
    },
  });

  // ✅ Mutation for send OTP sign up
  const sendOtpSignUpMutation = useMutation({
    mutationFn: async ({ email }: { email: string }) => {
      const response = await API_CLIENT.post(AuthRoutes.auth.signUp, {
        email,
      });
      return response.data;
    },
    onSuccess: (data: { message: string; userId: string }) => {
      // Store userId for verification step
      return data;
    },
    onError: (error: any) => {
      if (
        error?.response?.data?.message === 'User with this email already exists'
      ) {
        showToast('Email đã tồn tại trong hệ thống', 'error');
        router.push(ERouteTable.SIGIN_IN);
      } else {
        showToast('Không thể gửi OTP. Vui lòng thử lại.', 'error');
      }
    },
  });

  // ✅ Mutation for verify OTP (used for both sign-in and sign-up)
  const verifyOtpMutation = useMutation({
    mutationFn: async ({
      userId,
      otpCode,
    }: {
      userId: string;
      otpCode: string;
    }) => {
      const response = await API_CLIENT.post(AuthRoutes.auth.verify_email, {
        userId,
        otpCode,
      });
      return response.data;
    },
    onSuccess: async (data: {
      access_token: string;
      refresh_token: string;
      role: string;
    }) => {
      const { access_token } = data;
      setToken(access_token);

      // 🟡 Gọi profile API để lấy thông tin người dùng
      const profileRes = await API_CLIENT.get(AuthRoutes.auth.me);
      const userData = profileRes.data;

      // 🟡 Lưu user
      setUser(userData);

      await _queryClient.invalidateQueries({ queryKey: ['user'] });

      // ✅ Check if user has fullName, if not redirect to user info screen
      if (!userData.fullName || userData.fullName.trim() === '') {
        router.push(ERouteTable.USER_INFO);
      } else {
        router.push(ERouteTable.HOME); // ✅ Redirect to home if profile is complete
      }
    },
    onError: (error: any) => {
      if (error?.response?.status === 400) {
        showToast('OTP không hợp lệ hoặc đã hết hạn.', 'error');
      } else {
        showToast('Xác thực thất bại. Vui lòng thử lại.', 'error');
      }
    },
  });

  // ✅ Mutation for resend OTP
  const resendOtpMutation = useMutation({
    mutationFn: async ({ email }: { email: string }) => {
      const response = await API_CLIENT.post(AuthRoutes.auth.resend_otp, {
        email,
      });
      return response.data;
    },
    onSuccess: () => {
      showToast('OTP đã được gửi lại thành công', 'success');
    },
    onError: () => {
      showToast('Không thể gửi lại OTP. Vui lòng thử lại.', 'error');
    },
  });

  // ✅ Mutation for update user profile
  const updateProfileMutation = useMutation({
    mutationFn: async ({
      fullName,
      age,
      avatar,
    }: {
      fullName?: string;
      age?: number;
      avatar?: any;
    }) => {
      const formData = new FormData();

      if (fullName) {
        formData.append('fullName', fullName);
      }
      if (age) {
        formData.append('age', age.toString());
      }
      if (avatar) {
        formData.append('avatar', avatar);
      }

      const response = await API_CLIENT.patch(
        AuthRoutes.auth.updateProfile,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data;
    },
    onSuccess: async data => {
      // Update local user state with new data
      const profileRes = await API_CLIENT.get(AuthRoutes.auth.me);
      setUser(profileRes.data);
      await _queryClient.invalidateQueries({ queryKey: ['user'] });
      router.replace(ERouteTable.HOME);
    },
    onError: (error: any) => {
      showToast('Không thể cập nhật thông tin. Vui lòng thử lại.', 'error');
    },
  });

  // ✅ Fetch authenticated user
  const userQuery = useQuery({
    queryKey: ['user'],
    queryFn: async () => {
      try {
        const profileRes = await API_CLIENT.get(AuthRoutes.auth.me);
        setUser(profileRes.data);
        return profileRes.data || null;
      } catch (error) {
        return null;
      }
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    retry: false,
  });

  // ✅ Mutation for logout
  const signOutMutation = useMutation({
    mutationFn: async () => {
      await API_CLIENT.post('/auth/sign-out'); // ✅ Call logout API
    },
    onSuccess: async () => {
      await _queryClient.invalidateQueries({ queryKey: ['user'] }); // ✅ Clear React Query cache
      signOut(); // ✅ Clear Zustand store
      router.push(ERouteTable.SIGIN_IN); // ✅ Redirect to login page
    },
  });

  return {
    signOutMutation,
    userQuery,
    sendOtpSignInMutation,
    sendOtpSignUpMutation,
    verifyOtpMutation,
    resendOtpMutation,
    updateProfileMutation,
  };
}
