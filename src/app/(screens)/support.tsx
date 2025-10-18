import React, { useState } from 'react';
import {
  LayoutAnimation,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import AppBar from '@/components/common/AppBar';
import AppInput from '@/components/form/AppInput';
import ConfirmModal from '@/components/common/ConfirmModal';
import { Send2 } from 'iconsax-react-native';

// Enable LayoutAnimation on Android only on the old architecture (non-Fabric).
// On the New Architecture this call is a no-op and triggers a warning, so we guard it.
const isFabric =
  typeof global !== 'undefined' &&
  (global as any).nativeFabricUIManager != null;
if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental &&
  !isFabric
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type Faq = { q: string; a: string };

const FAQS: Faq[] = [
  {
    q: 'Làm cách nào để liên kết ứng dụng với tài khoản ngân hàng của tôi?',
    a: 'Bạn có thể vào mục Ví/Ngân hàng và làm theo hướng dẫn để liên kết. Một số ngân hàng cần xác thực OTP.',
  },
  {
    q: 'Dữ liệu của tôi có an toàn không?',
    a: 'Chúng tôi áp dụng chuẩn mã hóa và chính sách bảo mật nghiêm ngặt. Dữ liệu của bạn được bảo vệ theo chính sách riêng tư.',
  },
  {
    q: 'Tôi có thể xuất dữ liệu giao dịch của mình không?',
    a: 'Bạn có thể vào phần Báo cáo để xuất dữ liệu dưới định dạng CSV hoặc Excel.',
  },
  {
    q: 'Tại sao phần mềm gợi ý mục có thể không kỳ chính xác?',
    a: 'Gợi ý dựa trên lịch sử và mô hình máy học, đôi khi có sai khác. Bạn có thể chỉnh sửa thủ công để hệ thống học tốt hơn.',
  },
];

const FaqItem: React.FC<{ item: Faq }> = ({ item }) => {
  const [open, setOpen] = useState(false);
  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen(v => !v);
  };
  return (
    <View>
      <TouchableOpacity
        className='px-5 py-4'
        activeOpacity={0.85}
        onPress={toggle}
      >
        <Text className='text-primary text-base'>{item.q}</Text>
      </TouchableOpacity>
      {open && (
        <View className='px-5 pb-3'>
          <Text className='text-secondary text-sm'>{item.a}</Text>
        </View>
      )}
      <View
        style={{
          borderBottomWidth: 1,
          borderBottomColor: '#E9EBF0',
          borderStyle: 'dashed',
        }}
      />
    </View>
  );
};

const SupportScreen = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
  }>({});

  const validate = () => {
    const e: typeof errors = {};
    if (!name.trim()) e.name = 'Vui lòng nhập tên';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      e.email = 'Email không hợp lệ';
    if (!message.trim()) e.message = 'Vui lòng nhập tin nhắn';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = () => {
    if (!validate()) return;
    // Fake send
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <View className='flex-1 bg-white'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <View className='px-5 mb-3'>
          <AppBar title='Hỗ trợ' />
        </View>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 80 }}
        >
          <View className='px-5'>
            <Text className='text-secondary mb-4'>
              Chúng tôi luôn sẵn lòng trợ giúp bạn có trải nghiệm tốt nhất! Dưới
              đây là cách bạn có thể nhận được hỗ trợ.
            </Text>

            <Text className='text-primary font-semibold text-base mb-2'>
              1. Câu hỏi thường gặp
            </Text>
          </View>
          {FAQS.map(it => (
            <FaqItem key={it.q} item={it} />
          ))}

          <View className='px-5 mt-4'>
            <Text className='text-primary font-semibold text-base mb-2'>
              2. Gửi yêu cầu hỗ trợ
            </Text>
            <Text className='text-secondary text-xs mb-3'>
              Nếu bạn chưa tìm thấy câu trả lời trong phần FAQ, hãy gửi yêu cầu.
              Vui lòng cung cấp thông tin rõ ràng để chúng tôi hỗ trợ nhanh
              nhất.
            </Text>

            <AppInput
              // label="Tên"
              value={name}
              onChangeText={setName}
              placeholder='Tên'
              error={errors.name}
              style={{ borderColor: '#E5E7EB' }}
            />
            <AppInput
              // label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder='Email'
              keyboardType='email-address'
              autoCapitalize='none'
              error={errors.email}
              style={{ borderColor: '#E5E7EB' }}
            />

            <AppInput
              multiline
              numberOfLines={5}
              value={message}
              onChangeText={setMessage}
              placeholder='Tin nhắn'
              style={{
                height: 120,
                textAlignVertical: 'top',
                borderColor: '#E5E7EB',
              }}
              error={errors.message}
            />

            <TouchableOpacity
              className='h-12 rounded-2xl bg-[#0F9754] items-center justify-center flex-row gap-2'
              activeOpacity={0.9}
              onPress={onSubmit}
            >
              <Text className='text-white font-semibold'>Gửi</Text>
              <Send2 size={18} color='#FFFFFF' variant='Bold' />
            </TouchableOpacity>

            <View className='mt-6'>
              <Text className='text-primary font-semibold text-base mb-2'>
                3. Thời gian phản hồi
              </Text>
              <Text className='text-secondary text-sm'>
                Chúng tôi sẽ phản hồi hầu hết các yêu cầu hỗ trợ trong vòng 24 -
                48 giờ làm việc.
              </Text>

              <Text className='text-primary font-semibold text-base mt-4 mb-2'>
                4. Cập nhật và thông báo
              </Text>
              <Text className='text-secondary text-sm'>
                Mọi cập nhật quan trọng sẽ được thông báo trong Ứng dụng của
                bạn.
              </Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>

      <ConfirmModal
        visible={submitted}
        title='Yêu cầu hỗ trợ'
        message='Bạn đã gửi yêu cầu hỗ trợ. Chúng tôi sẽ phản hồi sớm nhất có thể (24 - 48 giờ làm việc).'
        confirmText='Xong'
        onConfirm={() => setSubmitted(false)}
      />
    </View>
  );
};

export default SupportScreen;
