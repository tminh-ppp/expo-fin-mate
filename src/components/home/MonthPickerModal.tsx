import React, { useMemo, useState } from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';

type Props = {
  visible: boolean;
  initialYear: number;
  initialMonth: number; // 1-12
  onClose: () => void;
  onConfirm: (year: number, month: number) => void;
};

const monthNames = [
  '01',
  '02',
  '03',
  '04',
  '05',
  '06',
  '07',
  '08',
  '09',
  '10',
  '11',
  '12',
];

const MonthPickerModal: React.FC<Props> = ({
  visible,
  initialYear,
  initialMonth,
  onClose,
  onConfirm,
}) => {
  const [year, setYear] = useState<number>(initialYear);
  const [month, setMonth] = useState<number>(initialMonth);

  // Keep internal state in sync when modal opens
  React.useEffect(() => {
    if (visible) {
      setYear(initialYear);
      setMonth(initialMonth);
    }
  }, [visible, initialYear, initialMonth]);

  const title = useMemo(
    () => `${monthNames[month - 1]}/${year}`,
    [month, year]
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType='fade'
      onRequestClose={onClose}
    >
      <View className='flex-1 bg-black/40 justify-end'>
        <View className='bg-white rounded-t-3xl p-5'>
          {/* Header year controls */}
          <View className='flex-row justify-between items-center mb-3'>
            <TouchableOpacity
              className='px-3 py-2'
              onPress={() => setYear(y => y - 1)}
            >
              <Text className='text-primary text-lg'>‹</Text>
            </TouchableOpacity>
            <Text className='text-primary text-base font-semibold'>{year}</Text>
            <TouchableOpacity
              className='px-3 py-2'
              onPress={() => setYear(y => y + 1)}
            >
              <Text className='text-primary text-lg'>›</Text>
            </TouchableOpacity>
          </View>

          {/* Months grid */}
          <View className='flex-row flex-wrap -mx-1'>
            {monthNames.map((m, idx) => {
              const mIndex = idx + 1;
              const isActive = mIndex === month;
              return (
                <View key={m} className='w-1/3 px-1 mb-2'>
                  <TouchableOpacity
                    onPress={() => setMonth(mIndex)}
                    className={`py-3 rounded-2xl items-center border ${
                      isActive
                        ? 'bg-[#EFEAFF] border-[#CFC6FF]'
                        : 'bg-white border-[#EFEFF5]'
                    }`}
                  >
                    <Text className='text-primary text-base'>{m}</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>

          {/* Footer */}
          <View className='mt-2 flex-row justify-between'>
            <TouchableOpacity
              onPress={onClose}
              className='flex-1 py-3 rounded-2xl bg-[#EFEFF5] mr-2 items-center'
            >
              <Text className='text-primary font-semibold'>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onConfirm(year, month)}
              className='flex-1 py-3 rounded-2xl bg-primary-main items-center'
            >
              <Text className='text-white font-semibold'>Chọn {title}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default MonthPickerModal;
