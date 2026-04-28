import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Platform,
} from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import Icon from 'react-native-vector-icons/Ionicons';
import {COLORS} from '../utils/colors';

export default function DateTimePicker({
  label,
  value,
  onChange,
  mode = 'date', // 'date' or 'time'
  icon,
  minimumDate,
  error,
}) {
  const [isPickerVisible, setPickerVisible] = useState(false);

  const showPicker = () => {
    setPickerVisible(true);
  };

  const hidePicker = () => {
    setPickerVisible(false);
  };

  const handleConfirm = (selectedDate) => {
    hidePicker();
    onChange(selectedDate);
  };

  const formatDate = (date) => {
    if (!date) return '';
    
    const options = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    };
    return date.toLocaleDateString('en-US', options);
  };

  const formatTime = (date) => {
    if (!date) return '';
    
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const displayValue = mode === 'date' 
    ? (value ? formatDate(value) : 'Select date')
    : (value ? formatTime(value) : 'Select time');

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <TouchableOpacity
        style={[styles.inputContainer, error && styles.inputError]}
        onPress={showPicker}
        activeOpacity={0.7}>
        {icon && (
          <Icon name={icon} size={20} color={COLORS.textSecondary} style={styles.icon} />
        )}
        <Text style={[styles.input, !value && styles.placeholder]}>
          {displayValue}
        </Text>
        <Icon name="chevron-down" size={20} color={COLORS.textSecondary} />
      </TouchableOpacity>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <DateTimePickerModal
        isVisible={isPickerVisible}
        mode={mode}
        date={value || new Date()}
        minimumDate={minimumDate}
        onConfirm={handleConfirm}
        onCancel={hidePicker}
        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
        textColor={COLORS.text}
        // Custom styling for iOS
        pickerContainerStyleIOS={styles.pickerContainer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  placeholder: {
    color: COLORS.textSecondary,
    fontWeight: '400',
  },
  errorText: {
    color: COLORS.error,
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  pickerContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
  },
});