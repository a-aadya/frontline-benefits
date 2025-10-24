import React, { useState, useEffect, useContext } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Title, Text, TextInput, Button, SegmentedButtons } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthContext } from '../context/AuthContext';

const ProfileScreen = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [yearsOfService, setYearsOfService] = useState('');
  const [serviceType, setServiceType] = useState('');

  const serviceOptions = [
    { value: 'Army', label: 'Army' },
    { value: 'Navy', label: 'Navy' },
    { value: 'Air Force', label: 'Air Force' },
    { value: 'Marines', label: 'Marines' },
    { value: 'Coast Guard', label: 'Coast Guard' },
    { value: 'Space Force', label: 'Space Force' },
  ];

  const genderOptions = [
    { value: 'Male', label: 'Male' },
    { value: 'Female', label: 'Female' },
    { value: 'Other', label: 'Other' },
    { value: 'Prefer not to say', label: 'Prefer not to say' },
  ];

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:3001';
      const token = user?.token;

      if (!token) {
        console.log('No token available');
        return;
      }

      const response = await fetch(`${API_URL}/api/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.profile) {
        setName(data.profile.name || '');
        setAge(data.profile.age ? String(data.profile.age) : '');
        setGender(data.profile.gender || '');
        setYearsOfService(data.profile.yearsOfService ? String(data.profile.yearsOfService) : '');
        setServiceType(data.profile.serviceType || '');
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Error', 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async () => {
    try {
      setSaving(true);
      const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:3001';
      const token = user?.token;

      if (!token) {
        Alert.alert('Error', 'You must be logged in to save profile');
        return;
      }

      const response = await fetch(`${API_URL}/api/profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim() || null,
          age: age ? parseInt(age) : null,
          gender: gender || null,
          yearsOfService: yearsOfService ? parseInt(yearsOfService) : null,
          serviceType: serviceType || null,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert('Success', 'Profile saved successfully!');
      } else {
        Alert.alert('Error', data.error || 'Failed to save profile');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#001F3F', '#7f1d1d']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <Title style={styles.headerTitle}>Profile</Title>
        <Text style={styles.tagline}>Update your veteran information</Text>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Personal Information</Text>

          <TextInput
            label="Full Name"
            value={name}
            onChangeText={setName}
            mode="outlined"
            style={styles.input}
            theme={{
              colors: {
                primary: '#DC2626',
                text: '#FFFFFF',
                placeholder: '#999',
                background: '#1A1A1A',
                surface: '#1A1A1A',
              }
            }}
            outlineColor="#2A2A2A"
            activeOutlineColor="#DC2626"
            textColor="#FFFFFF"
            placeholderTextColor="#999"
          />

          <TextInput
            label="Age"
            value={age}
            onChangeText={setAge}
            mode="outlined"
            keyboardType="numeric"
            style={styles.input}
            theme={{
              colors: {
                primary: '#DC2626',
                text: '#FFFFFF',
                placeholder: '#999',
                background: '#1A1A1A',
                surface: '#1A1A1A',
              }
            }}
            outlineColor="#2A2A2A"
            activeOutlineColor="#DC2626"
            textColor="#FFFFFF"
            placeholderTextColor="#999"
          />

          <Text style={styles.fieldLabel}>Gender</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.optionsScroll}>
            {genderOptions.map(option => (
              <Button
                key={option.value}
                mode={gender === option.value ? 'contained' : 'outlined'}
                onPress={() => setGender(option.value)}
                style={[
                  styles.optionButton,
                  gender === option.value && styles.optionButtonSelected
                ]}
                buttonColor={gender === option.value ? '#DC2626' : 'transparent'}
                textColor={gender === option.value ? '#FFFFFF' : '#999'}
                contentStyle={styles.optionButtonContent}
              >
                {option.label}
              </Button>
            ))}
          </ScrollView>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Military Service</Text>

          <Text style={styles.fieldLabel}>Branch of Service</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.optionsScroll}>
            {serviceOptions.map(option => (
              <Button
                key={option.value}
                mode={serviceType === option.value ? 'contained' : 'outlined'}
                onPress={() => setServiceType(option.value)}
                style={[
                  styles.optionButton,
                  serviceType === option.value && styles.optionButtonSelected
                ]}
                buttonColor={serviceType === option.value ? '#DC2626' : 'transparent'}
                textColor={serviceType === option.value ? '#FFFFFF' : '#999'}
                contentStyle={styles.optionButtonContent}
              >
                {option.label}
              </Button>
            ))}
          </ScrollView>

          <TextInput
            label="Years of Service"
            value={yearsOfService}
            onChangeText={setYearsOfService}
            mode="outlined"
            keyboardType="numeric"
            style={styles.input}
            theme={{
              colors: {
                primary: '#DC2626',
                text: '#FFFFFF',
                placeholder: '#999',
                background: '#1A1A1A',
                surface: '#1A1A1A',
              }
            }}
            outlineColor="#2A2A2A"
            activeOutlineColor="#DC2626"
            textColor="#FFFFFF"
            placeholderTextColor="#999"
          />
        </View>

        <Button
          mode="contained"
          onPress={saveProfile}
          loading={saving}
          disabled={saving}
          style={styles.saveButton}
          buttonColor="#DC2626"
          contentStyle={styles.saveButtonContent}
          labelStyle={styles.saveButtonLabel}
        >
          Save Profile
        </Button>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    padding: 20,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  tagline: {
    fontSize: 15,
    color: '#E5E5E5',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 80,
  },
  formSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
    backgroundColor: '#1A1A1A',
  },
  fieldLabel: {
    fontSize: 14,
    color: '#CCC',
    marginBottom: 8,
    fontWeight: '600',
  },
  optionsScroll: {
    marginBottom: 16,
  },
  optionButton: {
    marginRight: 8,
    borderColor: '#2A2A2A',
  },
  optionButtonSelected: {
    borderColor: '#DC2626',
  },
  optionButtonContent: {
    paddingHorizontal: 8,
  },
  saveButton: {
    marginTop: 8,
    borderRadius: 12,
  },
  saveButtonContent: {
    paddingVertical: 8,
  },
  saveButtonLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
});

export default ProfileScreen;
