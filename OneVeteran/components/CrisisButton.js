import React from 'react';
import { Alert, Linking, StyleSheet } from 'react-native';
import { FAB } from 'react-native-paper';

const CrisisButton = () => {
  const handleCrisisPress = () => {
    Alert.alert(
      'Veterans Crisis Line',
      'Call the Veterans Crisis Line at 988 (then press 1).',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Call Now',
          onPress: () => Linking.openURL('tel:988'),
          style: 'default',
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <FAB
      icon="phone"
      label="Get Help Now"
      style={styles.fab}
      onPress={handleCrisisPress}
      color="#FFFFFF"
    />
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 80,
    backgroundColor: '#B91C1C',
  },
});

export default CrisisButton;
