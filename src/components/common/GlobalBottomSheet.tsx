import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { Platform, View, ViewStyle } from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';

export type GlobalBottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  snapPoints?: (string | number)[];
  scroll?: boolean;
  contentContainerStyle?: ViewStyle;
  androidAdjustResize?: boolean;
};

const GlobalBottomSheet: React.FC<GlobalBottomSheetProps> = ({
  visible,
  onClose,
  children,
  snapPoints: snapProp,
  scroll = false,
  contentContainerStyle,
  androidAdjustResize = false,
}) => {
  const sheetRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo<(string | number)[]>(
    () => (snapProp && snapProp.length ? snapProp : ['50%']),
    [snapProp]
  );

  const backgroundStyle = useMemo(
    () => ({ backgroundColor: '#FFFFFF', borderRadius: 24 }) as const,
    []
  );
  const handleIndicatorStyle = useMemo(
    () => ({ backgroundColor: '#DADBE7' }) as const,
    []
  );

  useEffect(() => {
    if (visible) sheetRef.current?.present();
    else sheetRef.current?.dismiss();
  }, [visible]);

  const Container = scroll ? BottomSheetScrollView : View;

  const renderBackdrop = useCallback(
    (props: React.ComponentProps<typeof BottomSheetBackdrop>) => (
      <BottomSheetBackdrop
        {...props}
        pressBehavior='close'
        appearsOnIndex={0}
        disappearsOnIndex={-1}
      />
    ),
    []
  );

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={snapPoints as any}
      onDismiss={onClose}
      backdropComponent={renderBackdrop}
      handleIndicatorStyle={handleIndicatorStyle}
      backgroundStyle={backgroundStyle}
      enablePanDownToClose
      android_keyboardInputMode={Platform.select({
        android: androidAdjustResize ? 'adjustResize' : undefined,
        default: undefined,
      })}
    >
      <Container
        contentContainerStyle={scroll ? contentContainerStyle : undefined}
        style={!scroll ? contentContainerStyle : undefined}
      >
        {children}
      </Container>
    </BottomSheetModal>
  );
};

export default GlobalBottomSheet;
