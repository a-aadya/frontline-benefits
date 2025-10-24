import React, { useState, useEffect, useContext } from 'react';
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { Title, Text, TextInput, Button } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthContext } from '../context/AuthContext';

const ProfileScreen = () => {
  const { user } = useContext(AuthContext);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [yearsOfService, setYearsOfService] = useState('');
  const [serviceType, setServiceType] = useState('');

  const serviceOptions = ['Army', 'Navy', 'Air Force', 'Marines', 'Coast Guard', 'Space Force'];
  const genderOptions = ['Male', 'Female', 'Other', 'Prefer not to say'];

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:3001';
      const token = user?.token;

      if (!token) {
        console.log('No token available');
        return;
      }

      const response = await fetch(`${API_URL}/api/profile`, {
        headers: { 'Authorization': `Bearer ${token}` },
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
    }
  };

  const saveProfile = async () => {
    try {
      const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:3001';
      const token = user?.token;

      if (!token) {
        Alert.alert('Error', 'You must be logged in');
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

      if (response.ok) {
        Alert.alert('Success', 'Profile saved!');
      } else {
        Alert.alert('Error', 'Failed to save');
      }
    } catch (error) {
      console.error('Error saving:', error);
      Alert.alert('Error', 'Failed to save');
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
        <Text style={styles.headerTitle}>Profile</Text>
        <Text style={styles.tagline}>Update your veteran information</Text>
      </LinearGradient>

      <ScrollView style={styles.scrollView}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              mode="outlined"
              style={styles.textInput}
              outlineColor="#2A2A2A"
              activeOutlineColor="#DC2626"
              textColor="#FFFFFF"
              theme={{ colors: { background: '#1A1A1A' } }}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Age</Text>
            <TextInput
              value={age}
              onChangeText={setAge}
              mode="outlined"
              keyboardType="numeric"
              style={styles.textInput}
              outlineColor="#2A2A2A"
              activeOutlineColor="#DC2626"
              textColor="#FFFFFF"
              theme={{ colors: { background: '#1A1A1A' } }}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Gender</Text>
            <View style={styles.buttonRow}>
              {genderOptions.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.selectButton,
                    gender === option && styles.selectButtonActive
                  ]}
                  onPress={() => setGender(option)}
                >
                  <Text style={[
                    styles.selectButtonText,
                    gender === option && styles.selectButtonTextActive
                  ]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Military Service</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Branch of Service</Text>
            <View style={styles.buttonRow}>
              {serviceOptions.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.selectButton,
                    serviceType === option && styles.selectButtonActive
                  ]}
                  onPress={() => setServiceType(option)}
                >
                  <Text style={[
                    styles.selectButtonText,
                    serviceType === option && styles.selectButtonTextActive
                  ]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Years of Service</Text>
            <TextInput
              value={yearsOfService}
              onChangeText={setYearsOfService}
              mode="outlined"
              keyboardType="numeric"
              style={styles.textInput}
              outlineColor="#2A2A2A"
              activeOutlineColor="#DC2626"
              textColor="#FFFFFF"
              theme={{ colors: { background: '#1A1A1A' } }}
            />
          </View>
        </View>

        <Button
          mode="contained"
          onPress={saveProfile}
          style={styles.saveButton}
          buttonColor="#DC2626"
        >
          Save Profile
        </Button>

        <View style={{ height: 40 }} />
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
    paddingBottom: 25,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  tagline: {
    fontSize: 14,
    color: '#E5E5E5',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#CCCCCC',
    marginBottom: 8,
    fontWeight: '600',
  },
  textInput: {
    backgroundColor: '#1A1A1A',
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  selectButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#2A2A2A',
    marginBottom: 8,
  },
  selectButtonActive: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  selectButtonText: {
    fontSize: 13,
    color: '#999999',
    fontWeight: '600',
  },
  selectButtonTextActive: {
    color: '#FFFFFF',
  },
  saveButton: {
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 12,
    paddingVertical: 4,
  },
});

export default ProfileScreen;
