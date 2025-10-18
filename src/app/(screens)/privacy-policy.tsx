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

const PrivacyPolicyScreen = () => {
  return (
    <View className='flex-1 bg-white'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <View className='px-5 mb-3'>
          <AppBar title='Chính sách bảo mật' />
        </View>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 20, paddingBottom: 80 }}
        >
          <Text className='text-secondary text-xs mb-2'>
            Cập nhật lần cuối: 01/07/2025
          </Text>

          <Text className='text-primary'>
            Chính sách bảo mật này mô tả cách chúng tôi thu thập, sử dụng và
            chia sẻ thông tin của bạn khi sử dụng dịch vụ. Chúng tôi cam kết bảo
            vệ quyền riêng tư và đảm bảo an toàn cho dữ liệu cá nhân của bạn.
          </Text>

          <SectionTitle>1. Thông tin chúng tôi thu thập</SectionTitle>
          <Text className='text-primary mb-2'>
            Chúng tôi thu thập thông tin nhằm cung cấp và cải thiện dịch vụ:
          </Text>
          <Bullet>Thông tin tài khoản: họ tên, email.</Bullet>
          <Bullet>
            Dữ liệu giao dịch: khoản thu/chi, danh mục, ngày tháng, mô tả.
          </Bullet>
          <Bullet>
            Thông tin thiết bị & sử dụng: IP, loại thiết bị, thời gian truy cập,
            phiên bản hệ điều hành.
          </Bullet>

          <SectionTitle>2. Cách chúng tôi sử dụng thông tin</SectionTitle>
          <Bullet>Cung cấp và duy trì dịch vụ.</Bullet>
          <Bullet>Phân tích, cải thiện tính năng và trải nghiệm.</Bullet>
          <Bullet>Liên lạc hỗ trợ và thông báo cập nhật.</Bullet>

          <SectionTitle>3. Chia sẻ thông tin</SectionTitle>
          <Bullet>
            Chỉ chia sẻ khi có sự đồng ý của bạn hoặc theo yêu cầu pháp lý.
          </Bullet>
          <Bullet>Không bán thông tin cá nhân của bạn cho bên thứ ba.</Bullet>

          <SectionTitle>4. Bảo mật</SectionTitle>
          <Text className='text-primary'>
            Chúng tôi áp dụng các biện pháp kỹ thuật và tổ chức phù hợp để bảo
            vệ dữ liệu khỏi truy cập trái phép, mất mát hoặc tiết lộ.
          </Text>

          <SectionTitle>5. Quyền của bạn</SectionTitle>
          <Bullet>Yêu cầu truy cập, cập nhật hoặc xóa dữ liệu cá nhân.</Bullet>
          <Bullet>Rút lại sự đồng ý trong phạm vi pháp luật cho phép.</Bullet>

          <SectionTitle>6. Liên hệ</SectionTitle>
          <Text className='text-primary'>
            Nếu có câu hỏi, vui lòng liên hệ đội ngũ hỗ trợ của chúng tôi.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

export default PrivacyPolicyScreen;
