import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import GlobalBottomSheet from '@/components/common/GlobalBottomSheet';
import DotDivider from '@/components/common/DotDivider';
import DateTimePicker, {
  CalendarComponents,
  DateType,
  useDefaultStyles,
} from 'react-native-ui-datepicker';
import { ArrowLeft2, ArrowRight2, ArrowDown2 } from 'iconsax-react-native';

// Design tokens (quick to tweak)
const CAL_BG = '#ECFDF5'; // red-ish soft background
const CAL_SELECTED = '#0F9754';
const CAL_TEXT = '#212B42';
const CAL_ARROW = '#919EAB';
const CAL_TODAY_BORDER = '#0F9754';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSelect: (date: Date) => void;
  initialDate?: Date;
};

const CalendarPickerModal: React.FC<Props> = ({
  visible,
  onClose,
  onSelect,
  initialDate,
}) => {
  const now = initialDate || new Date();
  const [selectedDate, setSelectedDate] = useState(now);
  const defaultStyles = useDefaultStyles();
  const styles = {
    ...defaultStyles,
    container: {
      backgroundColor: CAL_BG,
      borderRadius: 16,
      paddingHorizontal: 12,
      paddingBottom: 12,
    },
    month_container: {
      paddingHorizontal: 12,
      paddingTop: 12,
      paddingBottom: 6,
    },
    weekday: { color: CAL_ARROW, textTransform: 'uppercase' },
    label: { color: CAL_TEXT },
    day: {
      width: 42,
      height: 42,
      borderRadius: 9999,
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
    },
    day_label: { lineHeight: 42, textAlign: 'center' },
    today: {
      width: 42,
      height: 42,
      borderRadius: 9999,
      borderColor: CAL_TODAY_BORDER,
      borderWidth: 1,
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
    },
    today_label: { lineHeight: 42, textAlign: 'center', color: CAL_TEXT },
    selected: {
      width: 42,
      height: 42,
      borderRadius: 9999,
      backgroundColor: CAL_SELECTED,
      borderColor: CAL_SELECTED,
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
    },
    selected_label: { color: '#FFFFFF', lineHeight: 42, textAlign: 'center' },
    month_selector_label: { textTransform: 'capitalize', fontSize: 16 },
    month_selector: { textTransform: 'capitalize', fontSize: 16 },
    month_selector_label_active: { textTransform: 'capitalize', fontSize: 16 },
    month_selector_active: { textTransform: 'capitalize', fontSize: 16 },
  } as const;

  useEffect(() => {
    // reset when open
    // keep console clean; removed debug logs
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    // Reset to initial when sheet opens
    const base = initialDate || new Date();
    setSelectedDate(base);
  }, [visible, initialDate]);

  const handleChange = ({ date }: { date: DateType }) => {
    if (!date) return;
    const d = new Date(date as any);
    setSelectedDate(d);
    onSelect(d);
    onClose();
  };

  return (
    <GlobalBottomSheet
      visible={visible}
      onClose={onClose}
      snapPoints={['55%']}
      androidAdjustResize
      contentContainerStyle={{ paddingTop: 16, paddingBottom: 32 }}
    >
      <View>
        <Text className='text-center text-base font-semibold text-primary mb-4 uppercase'>
          Chọn ngày
        </Text>
        <DotDivider />
        <View className='px-4 mt-4'>
          <View
            className='rounded-2xl overflow-hidden p-6'
            style={{ backgroundColor: CAL_BG }}
          >
            {(() => {
              const components: CalendarComponents = {
                IconPrev: (
                  <ArrowLeft2 size={22} color={CAL_ARROW} variant='Linear' />
                ),
                IconNext: (
                  <ArrowRight2 size={22} color={CAL_ARROW} variant='Linear' />
                ),
              };
              return (
                <DateTimePicker
                  mode='single'
                  date={selectedDate as unknown as DateType}
                  onChange={handleChange}
                  timeZone='Asia/Ho_Chi_Minh'
                  locale='vi'
                  navigationPosition='right'
                  weekdaysFormat='short'
                  monthsFormat='full'
                  monthCaptionFormat='full'
                  components={components}
                  styles={styles}
                  style={{}}
                />
              );
            })()}
          </View>
        </View>
      </View>
    </GlobalBottomSheet>
  );
};

export default CalendarPickerModal;
