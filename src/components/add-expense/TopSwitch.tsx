import React from 'react';
import { Text, TouchableOpacity, View, Dimensions } from 'react-native';
import { AddSquare, Scan } from 'iconsax-react-native';

interface TopSwitchProps {
  active?: 'manual' | 'scan';
  onChange?: (v: 'manual' | 'scan') => void;
}

const TopSwitch: React.FC<TopSwitchProps> = ({
  active = 'manual',
  onChange,
}) => {
  const screenWidth = Dimensions.get('window').width;
  const containerPadding = 2 * 1;
  const buttonWidth = (screenWidth - containerPadding - 40) / 2;

  const secondaryColor = '#6B7280';
  const activeColor = '#0F9754';

  return (
    <View className='flex-row bg-[#0F975414] rounded-2xl p-1 mt-5 mb-8'>
      {/* Manual */}
      <TouchableOpacity
        style={{
          backgroundColor: active === 'manual' ? 'white' : 'transparent',
          width: buttonWidth,
        }}
        className='flex-row justify-center items-center py-2 rounded-xl'
        onPress={() => onChange?.('manual')}
      >
        <AddSquare
          color={active === 'manual' ? activeColor : secondaryColor}
          size={20}
        />
        <Text
          className='text-sm font-medium ml-2'
          style={{ color: active === 'manual' ? activeColor : secondaryColor }}
        >
          Nhập thủ công
        </Text>
      </TouchableOpacity>

      {/* Scan */}
      <TouchableOpacity
        style={{
          backgroundColor: active === 'scan' ? 'white' : 'transparent',
          width: buttonWidth,
        }}
        className='flex-row justify-center items-center py-2 rounded-xl'
        onPress={() => onChange?.('scan')}
      >
        <Scan
          color={active === 'scan' ? activeColor : secondaryColor}
          size={20}
        />
        <Text
          className='text-sm font-medium ml-2'
          style={{ color: active === 'scan' ? activeColor : secondaryColor }}
        >
          Quét hóa đơn
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default TopSwitch;
