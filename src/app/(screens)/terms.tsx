import React from 'react';
import { SafeAreaView, ScrollView, StatusBar, Text, View } from 'react-native';
import AppBar from '@/components/common/AppBar';

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <Text className='text-primary font-semibold text-base mt-5 mb-2'>
    {children}
  </Text>
);

const Bullet = ({ children }: { children: React.ReactNode }) => (
  <View className='flex-row mb-1'>
    <Text className='text-primary mr-2'>•</Text>
    <Text className='text-primary flex-1'>{children}</Text>
  </View>
);

const TermsScreen = () => {
  return (
    <View className='flex-1 bg-white'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <View className='px-5 mb-3'>
          <AppBar title='Điều khoản & Điều kiện' />
        </View>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 20, paddingBottom: 80 }}
        >
          <Text className='text-secondary text-xs mb-2'>
            Cập nhật lần cuối: 01/07/2025
          </Text>

          <SectionTitle>1. Chấp nhận Điều khoản</SectionTitle>
          <Text className='text-primary mb-2'>
            Bằng cách tạo tài khoản hoặc sử dụng Ứng dụng, bạn xác nhận đã đọc,
            hiểu và đồng ý bị ràng buộc bởi các Điều khoản này và Chính sách bảo
            mật. Nếu không đồng ý, vui lòng không sử dụng Ứng dụng.
          </Text>

          <SectionTitle>2. Dịch vụ được cung cấp</SectionTitle>
          <Bullet>Theo dõi và phân loại giao dịch thu/chi.</Bullet>
          <Bullet>
            Liên kết ví hoặc tài khoản ngân hàng (nếu được hỗ trợ).
          </Bullet>
          <Bullet>Báo cáo và biểu đồ tình hình tài chính.</Bullet>

          <SectionTitle>3. Quyền & trách nhiệm của người dùng</SectionTitle>
          <Bullet>Người dùng phải đủ 18 tuổi để sử dụng.</Bullet>
          <Bullet>Chịu trách nhiệm bảo mật thông tin đăng nhập.</Bullet>
          <Bullet>Không sử dụng Ứng dụng cho mục đích trái pháp luật.</Bullet>

          <SectionTitle>4. Giới hạn trách nhiệm</SectionTitle>
          <Text className='text-primary'>
            Chúng tôi không chịu trách nhiệm cho các thiệt hại gián tiếp hoặc hệ
            quả phát sinh từ việc sử dụng Ứng dụng, trong phạm vi pháp luật cho
            phép.
          </Text>

          <SectionTitle>5. Sửa đổi</SectionTitle>
          <Text className='text-primary'>
            Chúng tôi có thể cập nhật Điều khoản theo thời gian. Thay đổi sẽ có
            hiệu lực khi được đăng tải trong Ứng dụng.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

export default TermsScreen;
