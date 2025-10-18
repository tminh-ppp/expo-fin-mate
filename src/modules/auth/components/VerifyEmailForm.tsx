import { Text, TouchableOpacity, View } from 'react-native';
import React, { useMemo, useState } from 'react';
import AppButton from '@/components/common/AppButton';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ERouteTable } from '@/constants/route-table';
import OtpInput from '@/components/form/OtpInput';
import { ArrowLeft2 } from 'iconsax-react-native';
import { maskEmail } from '../validation/user';
import { useAuth } from '@/modules/auth/hooks/useAuth';

type Props = {};

const VerifyEmailForm = ({}: Props) => {
  const router = useRouter();
  const { verifyOtpMutation, resendOtpMutation } = useAuth();
  const params = useLocalSearchParams<{
    email?: string;
    userId?: string;
    type?: 'signin' | 'signup';
  }>();

  const email = useMemo(
    () => (params?.email ? String(params.email) : ''),
    [params]
  );
  const userId = useMemo(
    () => (params?.userId ? String(params.userId) : ''),
    [params]
  );

  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState<string | undefined>();

  const _handleVerify = async () => {
    setOtpError(undefined);

    if (otp.length !== 6) {
      setOtpError('Mã OTP gồm 6 chữ số');
      return;
    }

    if (!userId) {
      setOtpError('Thiếu thông tin xác thực');
      return;
    }

    try {
      await verifyOtpMutation.mutateAsync({
        userId,
        otpCode: otp,
      });
    } catch (error) {
      console.error('Verification error:', error);
    }
  };

  const _onResendCode = async () => {
    if (!email) {
      alert('Email không hợp lệ');
      return;
    }

    try {
      await resendOtpMutation.mutateAsync({ email });
      setOtp('');
    } catch (error) {
      console.error('Resend OTP error:', error);
    }
  };

  const _onSignIn = () => {
    router.push(ERouteTable.SIGIN_IN);
  };

  const _handleOtpChange = (value: string) => {
    setOtp(value);
  };

  return (
    <View className='px-8'>
      <Text className='text-3xl text-center text-primary mb-10'>
        Kiểm tra email
      </Text>
      <View className='p-6'>
        <Text className='text-sm text-center text-disabled'>
          Chúng tôi đã gửi cho bạn một mã xác nhận. {`\n`}
          Vui lòng kiểm tra hộp thư đến của bạn tại {`\n`}
          {maskEmail(email) || 'user@example.com'}.
        </Text>
      </View>
      <View className='flex-col gap-4'>
        <View>
          <OtpInput length={6} onChange={_handleOtpChange} error={otpError} />
        </View>

        <AppButton
          title='Xác thực'
          onPress={_handleVerify}
          disabled={verifyOtpMutation.isPending}
        />
        <View className='items-center gap-4'>
          <Text className='text-primary text-sm'>
            Gửi lại mã. Vui lòng kiểm tra email của bạn.
          </Text>
          <TouchableOpacity
            onPress={_onResendCode}
            disabled={resendOtpMutation.isPending}
          >
            <Text className='text-secondary'>
              {resendOtpMutation.isPending ? 'Đang gửi...' : 'Gửi lại mã'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={_onSignIn}
            className='flex-row gap-1 items-center mt-8'
          >
            <ArrowLeft2 size='20' color='#212B36' />
            <Text className='text-primary'>Quay lại đăng nhập</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default VerifyEmailForm;
