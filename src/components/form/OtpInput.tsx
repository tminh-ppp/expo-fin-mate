import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  TextInput,
  NativeSyntheticEvent,
  TextInputKeyPressEventData,
} from 'react-native';

type Props = {
  length?: number;
  onChange?: (code: string) => void;
  error?: string;
};

const OtpInput: React.FC<Props> = ({ length = 6, onChange, error }) => {
  const [otp, setOtp] = useState<string[]>(Array(length).fill(''));
  const [focusIndex, setFocusIndex] = useState<number>(0);
  const inputs = useRef<Array<TextInput | null>>([]);

  useEffect(() => {
    if (otp.every(d => d === '')) {
      inputs.current[0]?.focus();
    }
  }, [otp]);

  const handleChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    if (text && index < length - 1) {
      inputs.current[index + 1]?.focus();
    }

    onChange?.(newOtp.join(''));
  };

  const handleKeyPress = (
    e: NativeSyntheticEvent<TextInputKeyPressEventData>,
    index: number
  ) => {
    if (e.nativeEvent.key !== 'Backspace') return;

    // If current box has value, clear it without moving focus
    if (otp[index]) {
      const newOtp = [...otp];
      newOtp[index] = '';
      setOtp(newOtp);
      onChange?.(newOtp.join(''));
      return;
    }

    // If current box is empty, delete the previous box and focus it
    if (index > 0) {
      const newOtp = [...otp];
      newOtp[index - 1] = '';
      setOtp(newOtp);
      inputs.current[index - 1]?.focus();
      onChange?.(newOtp.join(''));
    }
  };

  return (
    <View className='flex-row justify-center gap-2 mt-4'>
      {otp.map((digit, index) => {
        const BOX_SIZE = 56; // px
        const FONT_SIZE = 24;
        const isFocused = focusIndex === index;
        const borderColor = error
          ? '#EF4444'
          : isFocused
            ? '#0F9754'
            : '#D4D4D8';
        const bgColor = '#FFFFFF';
        const vPad = Math.max(0, (BOX_SIZE - FONT_SIZE) / 2);
        return (
          <TextInput
            key={index}
            ref={el => {
              inputs.current[index] = el;
            }}
            placeholder='-'
            placeholderTextColor='#9CA3AF'
            value={digit}
            onFocus={() => setFocusIndex(index)}
            onBlur={() => setFocusIndex(-1)}
            onChangeText={text =>
              handleChange(text.replace(/\D/g, '').slice(-1), index)
            }
            onKeyPress={e => handleKeyPress(e, index)}
            keyboardType='number-pad'
            maxLength={1}
            style={{
              width: 56, // hoặc 56 cho khớp
              height: BOX_SIZE,
              textAlign: 'center',
              textAlignVertical: 'center', // Android
              paddingVertical: 0, // bỏ padding thủ công
              includeFontPadding: false as any,
              borderColor,
              backgroundColor: bgColor,
              fontSize: FONT_SIZE,
            }}
            className='font-semibold rounded-2xl border text-black text-center'
            returnKeyType='done'
            importantForAutofill='yes'
            textContentType='oneTimeCode'
            autoComplete='one-time-code'
            selectionColor='#0F9754'
            selection={
              isFocused ? { start: digit.length, end: digit.length } : undefined
            }
            caretHidden
          />
        );
      })}
    </View>
  );
};

export default OtpInput;
