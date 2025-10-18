import {
  ImageBackground,
  SafeAreaView,
  ScrollView,
  StatusBar,
} from 'react-native';
import React from 'react';
import AppHeader from '@/components/common/AppHeader';
import WalletHome from '@/components/home/WalletHome';
import ListButtonAction from '@/components/home/ListButtonAction';
import ExpenseSection from '@/components/home/ExpenseSection';
import { images } from '@/constants';

const Home = () => {
  return (
    <ImageBackground source={images.bgMain} className='flex-1 px-5 '>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppHeader title='' />
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 200 }}
          keyboardShouldPersistTaps='handled'
          showsVerticalScrollIndicator={false}
        >
          <WalletHome />
          <ListButtonAction />
          <ExpenseSection />
        </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default Home;
