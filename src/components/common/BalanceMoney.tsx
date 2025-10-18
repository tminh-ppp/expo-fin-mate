import { Text, TouchableOpacity, View } from 'react-native';
import React, { useMemo, useState } from 'react';
import { Eye, EyeSlash } from 'iconsax-react-native';
import { formatCurrencyToVND } from '@/utils/utils';

export enum ESizeBalance {
  M,
  S,
}

type Props = {
  size?: ESizeBalance;
  balance: number;
  show?: boolean;
  onToggleShow?: () => void;
  showToggleIcon?: boolean;
  isWhite?: boolean;
};

const BalanceMoney = ({
  size = ESizeBalance.M,
  balance,
  show,
  onToggleShow,
  showToggleIcon = true,
  isWhite = false,
}: Props) => {
  const [uncontrolledShow, setUncontrolledShow] = useState(true);
  const isControlled = useMemo(() => show !== undefined, [show]);
  const showBalance = isControlled ? (show as boolean) : uncontrolledShow;

  return (
    <View className='flex-row items-center gap-3'>
      <Text
        className={`font-semibold ${isWhite ? 'text-white' : 'text-black'}  ${
          size == ESizeBalance.M ? 'text-3xl min-w-48' : 'text-2xl min-w-36'
        }`}
      >
        {showBalance ? formatCurrencyToVND(balance) : '••••••••••'}đ
      </Text>
      {showToggleIcon && (
        <TouchableOpacity
          onPress={() => {
            if (isControlled) {
              onToggleShow && onToggleShow();
            } else {
              setUncontrolledShow(s => !s);
            }
          }}
        >
          {showBalance ? (
            <Eye
              size={size == ESizeBalance.M ? 20 : 16}
              color={isWhite ? 'white' : 'black'}
              variant='Bold'
            />
          ) : (
            <EyeSlash
              size={size == ESizeBalance.M ? 20 : 16}
              color={isWhite ? 'white' : 'black'}
              variant='Bold'
            />
          )}
        </TouchableOpacity>
      )}
    </View>
  );
};

export default BalanceMoney;
