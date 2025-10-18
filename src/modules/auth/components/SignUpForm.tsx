import { Text, TouchableOpacity, View } from 'react-native';
import React, { useState } from 'react';
import GoogleButton from '@/components/common/GoogleButton';
import AppInput from '@/components/form/AppInput';
import AppButton from '@/components/common/AppButton';
import { useRouter } from 'expo-router';
import { ERouteTable } from '@/constants/route-table';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import { z } from 'zod';

type Props = {};

const SignUpForm = ({}: Props) => {
  const router = useRouter();
  const { sendOtpSignUpMutation } = useAuth();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();

  const _handleSignUp = async () => {
    setEmailError(undefined);
    const emailSchema = z.string().email('Email không hợp lệ');
    const parsed = emailSchema.safeParse(email.trim());
    if (!parsed.success) {
      setEmailError(parsed.error.errors[0]?.message || 'Email không hợp lệ');
      return;
    }

    try {
      const result = await sendOtpSignUpMutation.mutateAsync({
        email: parsed.data,
      });

      router.push({
        pathname: ERouteTable.VERIFY_EMAIL,
        params: {
          email: parsed.data,
          userId: result.userId,
          type: 'signup',
        },
      });
    } catch (error) {
      console.error('Sign up error:', error);
    }
  };

  const _onSignInScreen = () => {
    router.push(ERouteTable.SIGIN_IN);
  };
  return (
    <View className='px-8'>
      <Text className='text-3xl text-center text-primary mb-10'>
        Tạo tài khoản
      </Text>
      {/*<GoogleButton title='Đăng ký bằng Google' />*/}
      {/* <View className='p-6'>
        <Text className='text-sm text-center text-disabled'>
          Hoặc sử dụng email của bạn
        </Text>
      </View> */}
      <View className='flex-col gap-4'>
        <View>
          <AppInput
            label='Email'
            placeholder='user@example.com'
            autoCapitalize='none'
            keyboardType='email-address'
            value={email}
            onChangeText={setEmail}
            error={emailError}
            required
            className='bg-transparent border border-[#919EAB52] h-14 rounded-xl mt-2 px-4'
          />
        </View>

        <AppButton
          title='Tạo tài khoản'
          onPress={_handleSignUp}
          disabled={sendOtpSignUpMutation.isPending}
        />
        <View className='flex-row gap-2 justify-center'>
          <Text className='text-secondary text-sm'>Bạn có một tài khoản?</Text>
          <TouchableOpacity onPress={_onSignInScreen}>
            <Text className='underline text-primary'>Đăng nhập</Text>
          </TouchableOpacity>
        </View>
        <Text className='text-xs text-center text-disabled mt-4'>
          Bằng cách đăng ký, bạn đồng ý với Điều khoản, Chính sách bảo mật và
          quyền riêng tư của chúng tôi
        </Text>
      </View>
    </View>
  );
};

export default SignUpForm;
