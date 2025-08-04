import { AppColors } from '@/constants/AppColors';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Text,
  TextStyle,
  TouchableOpacity,
  ViewStyle
} from 'react-native';

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'success' | 'error' | 'custom';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: 'left' | 'right';
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

export default function CustomButton({
  title,
  onPress,
  variant = 'custom',
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  style,
  textStyle,
  fullWidth = false,
}: CustomButtonProps) {
  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 8,
      opacity: disabled || loading ? 0.6 : 1,
    };

    // Size styles
    const sizeStyles: Record<string, ViewStyle> = {
      small: { paddingVertical: 8, paddingHorizontal: 16 },
      medium: { paddingVertical: 12, paddingHorizontal: 20 },
      large: { paddingVertical: 16, paddingHorizontal: 24 },
    };

    // Variant styles
    const variantStyles: Record<string, ViewStyle> = {
      primary: { backgroundColor: AppColors.primary },
      secondary: { backgroundColor: AppColors.textSecondary },
      success: { backgroundColor: AppColors.success },
      error: { backgroundColor: AppColors.error },
      custom: { backgroundColor: AppColors.button }, // Tu color personalizado
    };

    // Width style
    const widthStyle: ViewStyle = fullWidth ? { width: '100%' as const } : {};

    return {
      ...baseStyle,
      ...sizeStyles[size],
      ...variantStyles[variant],
      ...widthStyle,
      ...style,
    };
  };

  const getTextStyle = (): TextStyle => {
    const baseTextStyle: TextStyle = {
      color: AppColors.buttonText, // Tu color de texto personalizado
      fontWeight: '600',
    };

    const sizeTextStyles = {
      small: { fontSize: 14 },
      medium: { fontSize: 16 },
      large: { fontSize: 18 },
    };

    return {
      ...baseTextStyle,
      ...sizeTextStyles[size],
      ...textStyle,
    };
  };

  const getIconSize = () => {
    const iconSizes = {
      small: 16,
      medium: 20,
      large: 24,
    };
    return iconSizes[size];
  };

  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator
          size="small"
          color={AppColors.buttonText}
        />
      );
    }

    const iconElement = icon ? (
      <Ionicons
        name={icon}
        size={getIconSize()}
        color={AppColors.buttonText}
        style={iconPosition === 'left' ? { marginRight: 8 } : { marginLeft: 8 }}
      />
    ) : null;

    const textElement = <Text style={getTextStyle()}>{title}</Text>;

    return (
      <>
        {iconPosition === 'left' && iconElement}
        {textElement}
        {iconPosition === 'right' && iconElement}
      </>
    );
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {renderContent()}
    </TouchableOpacity>
  );
}

// Componentes específicos para casos comunes
export function PrimaryButton(props: Omit<CustomButtonProps, 'variant'>) {
  return <CustomButton {...props} variant="primary" />;
}

export function SecondaryButton(props: Omit<CustomButtonProps, 'variant'>) {
  return <CustomButton {...props} variant="secondary" />;
}

export function SuccessButton(props: Omit<CustomButtonProps, 'variant'>) {
  return <CustomButton {...props} variant="success" />;
}

export function ErrorButton(props: Omit<CustomButtonProps, 'variant'>) {
  return <CustomButton {...props} variant="error" />;
}

// Tu botón personalizado con los colores específicos
export function AppButton(props: Omit<CustomButtonProps, 'variant'>) {
  return <CustomButton {...props} variant="custom" />;
}