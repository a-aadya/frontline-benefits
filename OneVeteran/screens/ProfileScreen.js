import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, Switch } from 'react-native';
import { Text, TextInput, Button, Avatar, Chip, Menu } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ProfileScreen = () => {
  const { currentUser, apiUrl } = useAuth();
  
  // Veteran fields
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [yearsOfService, setYearsOfService] = useState('');
  const [serviceType, setServiceType] = useState('');
  
  // First Responder fields
  const [responderRoles, setResponderRoles] = useState([]);
  const [responderState, setResponderState] = useState('');
  const [responderAgency, setResponderAgency] = useState('');
  const [isVolunteer, setIsVolunteer] = useState(false);
  const [responderYears, setResponderYears] = useState('');
  const [hasFamilyEligibility, setHasFamilyEligibility] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState('');
  const [stateMenuVisible, setStateMenuVisible] = useState(false);

  const serviceOptions = [
    { label: 'Army', icon: 'shield' },
    { label: 'Navy', icon: 'water' },
    { label: 'Air Force', icon: 'airplane' },
    { label: 'Marines', icon: 'fitness' },
    { label: 'Coast Guard', icon: 'boat' },
    { label: 'Space Force', icon: 'rocket' },
  ];

  const responderRoleOptions = [
    { label: 'Firefighter', icon: 'flame' },
    { label: 'EMT', icon: 'medical' },
    { label: 'Paramedic', icon: 'medkit' },
    { label: 'Law Enforcement', icon: 'shield-checkmark' },
    { label: 'Dispatcher/911', icon: 'call' },
    { label: 'Corrections', icon: 'lock-closed' },
    { label: 'SAR', icon: 'search' },
    { label: 'Volunteer Dept', icon: 'people' },
  ];

  const genderOptions = ['Male', 'Female', 'Other', 'Prefer not to say'];
  
  const usStates = [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware',
    'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky',
    'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi',
    'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico',
    'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania',
    'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont',
    'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'
  ];

  useEffect(() => {
    loadProfile();
    checkBiometricAvailability();
    loadBiometricPreference();
  }, []);

  const checkBiometricAvailability = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      const available = compatible && enrolled;
      
      setBiometricAvailable(available);
      
      if (available) {
        const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
        if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
          setBiometricType('Face ID');
        } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
          setBiometricType('Fingerprint');
        } else {
          setBiometricType('Biometric');
        }
      }
    } catch (error) {
      console.error('Error checking biometric:', error);
    }
  };

  const loadBiometricPreference = async () => {
    try {
      const enabled = await AsyncStorage.getItem('biometricEnabled');
      setBiometricEnabled(enabled === 'true');
    } catch (error) {
      console.error('Error loading biometric preference:', error);
    }
  };

  const toggleBiometric = async (value) => {
    try {
      if (value) {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: `Enable ${biometricType} for OneVeteran`,
          fallbackLabel: 'Use password instead',
        });

        if (result.success) {
          await AsyncStorage.setItem('biometricEnabled', 'true');
          await AsyncStorage.setItem('savedEmail', currentUser.email);
          setBiometricEnabled(true);
          Alert.alert('Success', `${biometricType} enabled successfully!`);
        } else {
          Alert.alert('Failed', `${biometricType} authentication failed`);
        }
      } else {
        await AsyncStorage.setItem('biometricEnabled', 'false');
        await AsyncStorage.removeItem('savedEmail');
        setBiometricEnabled(false);
        Alert.alert('Disabled', `${biometricType} login has been disabled`);
      }
    } catch (error) {
      console.error('Error toggling biometric:', error);
      Alert.alert('Error', 'Failed to update biometric settings');
    }
  };

  const loadProfile = async () => {
    try {
      setLoading(true);
      const token = currentUser?.token;

      if (!token) {
        console.log('No token available');
        setLoading(false);
        return;
      }

      const response = await fetch(`${apiUrl}/api/profile`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const data = await response.json();

      if (data.profile) {
        setName(data.profile.name || '');
        setAge(data.profile.age ? String(data.profile.age) : '');
        setGender(data.profile.gender || '');
        setYearsOfService(data.profile.yearsOfService ? String(data.profile.yearsOfService) : '');
        setServiceType(data.profile.serviceType || '');
        
        setResponderRoles(data.profile.responderRoles || []);
        setResponderState(data.profile.responderState || '');
        setResponderAgency(data.profile.responderAgency || '');
        setIsVolunteer(data.profile.isVolunteer || false);
        setResponderYears(data.profile.responderYears ? String(data.profile.responderYears) : '');
        setHasFamilyEligibility(data.profile.hasFamilyEligibility || false);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async () => {
    try {
      setSaving(true);
      const token = currentUser?.token;

      if (!token) {
        Alert.alert('Error', 'You must be logged in');
        return;
      }

      const response = await fetch(`${apiUrl}/api/profile`, {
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
          responderRoles: responderRoles.length > 0 ? responderRoles : null,
          responderState: responderState.trim() || null,
          responderAgency: responderAgency.trim() || null,
          isVolunteer: isVolunteer,
          responderYears: responderYears ? parseInt(responderYears) : null,
          hasFamilyEligibility: hasFamilyEligibility,
        }),
      });

      if (response.ok) {
        Alert.alert('Success', 'Profile saved successfully!');
      } else {
        Alert.alert('Error', 'Failed to save profile');
      }
    } catch (error) {
      console.error('Error saving:', error);
      Alert.alert('Error', 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const getInitials = () => {
    if (name && name.trim()) {
      const parts = name.trim().split(' ');
      if (parts.length >= 2) {
        return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
      }
      return name.substring(0, 2).toUpperCase();
    }
    return currentUser?.email?.substring(0, 2).toUpperCase() || 'VE';
  };

  const toggleResponderRole = (role) => {
    if (responderRoles.includes(role)) {
      setResponderRoles(responderRoles.filter(r => r !== role));
    } else {
      setResponderRoles([...responderRoles, role]);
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
        <View style={styles.headerContent}>
          <Avatar.Text 
            size={70} 
            label={getInitials()} 
            style={styles.avatar}
            labelStyle={styles.avatarLabel}
            color="#FFFFFF"
          />
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>My Profile</Text>
            <Text style={styles.tagline}>Veteran & First Responder</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="person-outline" size={24} color="#DC2626" />
            <Text style={styles.sectionTitle}>Personal Information</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                mode="outlined"
                placeholder="Enter your full name"
                placeholderTextColor="#666666"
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
                placeholder="Enter your age"
                placeholderTextColor="#666666"
                style={styles.textInput}
                outlineColor="#2A2A2A"
                activeOutlineColor="#DC2626"
                textColor="#FFFFFF"
                theme={{ colors: { background: '#1A1A1A' } }}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Gender</Text>
              <View style={styles.buttonGrid}>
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
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="medal-outline" size={24} color="#DC2626" />
            <Text style={styles.sectionTitle}>Military Service</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Branch of Service</Text>
              <View style={styles.serviceGrid}>
                {serviceOptions.map((option) => (
                  <TouchableOpacity
                    key={option.label}
                    style={[
                      styles.serviceButton,
                      serviceType === option.label && styles.serviceButtonActive
                    ]}
                    onPress={() => setServiceType(option.label)}
                  >
                    <Ionicons
                      name={option.icon}
                      size={24}
                      color={serviceType === option.label ? '#FFFFFF' : '#999999'}
                      style={styles.serviceIcon}
                    />
                    <Text style={[
                      styles.serviceButtonText,
                      serviceType === option.label && styles.serviceButtonTextActive
                    ]}>
                      {option.label}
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
                placeholder="Enter years of service"
                placeholderTextColor="#666666"
                style={styles.textInput}
                outlineColor="#2A2A2A"
                activeOutlineColor="#DC2626"
                textColor="#FFFFFF"
                theme={{ colors: { background: '#1A1A1A' } }}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="pulse-outline" size={24} color="#DC2626" />
            <Text style={styles.sectionTitle}>First Responder</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Role(s) - Select all that apply</Text>
              <View style={styles.chipContainer}>
                {responderRoleOptions.map((option) => (
                  <Chip
                    key={option.label}
                    selected={responderRoles.includes(option.label)}
                    onPress={() => toggleResponderRole(option.label)}
                    style={[
                      styles.chip,
                      responderRoles.includes(option.label) && styles.chipSelected
                    ]}
                    textStyle={[
                      styles.chipText,
                      responderRoles.includes(option.label) && styles.chipTextSelected
                    ]}
                    icon={() => (
                      <Ionicons
                        name={option.icon}
                        size={16}
                        color={responderRoles.includes(option.label) ? '#FFFFFF' : '#999999'}
                      />
                    )}
                  >
                    {option.label}
                  </Chip>
                ))}
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>State</Text>
              <Menu
                visible={stateMenuVisible}
                onDismiss={() => setStateMenuVisible(false)}
                anchor={
                  <TouchableOpacity
                    onPress={() => setStateMenuVisible(true)}
                    style={styles.dropdownButton}
                  >
                    <Text style={styles.dropdownButtonText}>
                      {responderState || 'Select your state'}
                    </Text>
                    <Ionicons name="chevron-down" size={20} color="#999999" />
                  </TouchableOpacity>
                }
                contentStyle={styles.menuContent}
              >
                <ScrollView style={styles.menuScroll}>
                  {usStates.map((state) => (
                    <Menu.Item
                      key={state}
                      onPress={() => {
                        setResponderState(state);
                        setStateMenuVisible(false);
                      }}
                      title={state}
                      titleStyle={[
                        styles.menuItemText,
                        responderState === state && styles.menuItemTextSelected
                      ]}
                      style={[
                        styles.menuItem,
                        responderState === state && styles.menuItemSelected
                      ]}
                    />
                  ))}
                </ScrollView>
              </Menu>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Agency (Optional)</Text>
              <TextInput
                value={responderAgency}
                onChangeText={setResponderAgency}
                mode="outlined"
                placeholder="Department or agency name"
                placeholderTextColor="#666666"
                style={styles.textInput}
                outlineColor="#2A2A2A"
                activeOutlineColor="#DC2626"
                textColor="#FFFFFF"
                theme={{ colors: { background: '#1A1A1A' } }}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Years as First Responder</Text>
              <TextInput
                value={responderYears}
                onChangeText={setResponderYears}
                mode="outlined"
                keyboardType="numeric"
                placeholder="Enter years"
                placeholderTextColor="#666666"
                style={styles.textInput}
                outlineColor="#2A2A2A"
                activeOutlineColor="#DC2626"
                textColor="#FFFFFF"
                theme={{ colors: { background: '#1A1A1A' } }}
              />
            </View>

            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleTitle}>Volunteer Status</Text>
                <Text style={styles.toggleSubtitle}>Are you a volunteer responder?</Text>
              </View>
              <Switch
                value={isVolunteer}
                onValueChange={setIsVolunteer}
                trackColor={{ false: '#2A2A2A', true: '#DC2626' }}
                thumbColor={isVolunteer ? '#FFFFFF' : '#999999'}
              />
            </View>

            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleTitle}>Family Eligibility</Text>
                <Text style={styles.toggleSubtitle}>Include family benefits and resources</Text>
              </View>
              <Switch
                value={hasFamilyEligibility}
                onValueChange={setHasFamilyEligibility}
                trackColor={{ false: '#2A2A2A', true: '#DC2626' }}
                thumbColor={hasFamilyEligibility ? '#FFFFFF' : '#999999'}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="shield-checkmark-outline" size={24} color="#DC2626" />
            <Text style={styles.sectionTitle}>Security</Text>
          </View>

          <View style={styles.card}>
            {biometricAvailable ? (
              <View style={styles.biometricRow}>
                <View style={styles.biometricInfo}>
                  <Text style={styles.biometricTitle}>{biometricType} Login</Text>
                  <Text style={styles.biometricSubtitle}>
                    Use {biometricType.toLowerCase()} to quickly sign in
                  </Text>
                </View>
                <Switch
                  value={biometricEnabled}
                  onValueChange={toggleBiometric}
                  trackColor={{ false: '#2A2A2A', true: '#DC2626' }}
                  thumbColor={biometricEnabled ? '#FFFFFF' : '#999999'}
                />
              </View>
            ) : (
              <View style={styles.biometricUnavailable}>
                <Ionicons name="alert-circle-outline" size={24} color="#999999" />
                <Text style={styles.biometricUnavailableText}>
                  Biometric authentication is not available on this device
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.saveButtonContainer}>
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
            {saving ? 'Saving...' : 'Save Profile'}
          </Button>
        </View>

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
    paddingTop: 30,
    paddingBottom: 30,
    paddingHorizontal: 25,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginRight: 15,
  },
  avatarLabel: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  tagline: {
    fontSize: 14,
    color: '#E5E5E5',
    opacity: 0.9,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 10,
  },
  card: {
    backgroundColor: '#0D0D0D',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1A1A1A',
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    color: '#CCCCCC',
    marginBottom: 10,
    fontWeight: '600',
  },
  textInput: {
    backgroundColor: '#1A1A1A',
    fontSize: 16,
  },
  buttonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  selectButton: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#1A1A1A',
    borderWidth: 2,
    borderColor: '#2A2A2A',
    minWidth: 100,
    alignItems: 'center',
  },
  selectButtonActive: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  selectButtonText: {
    fontSize: 14,
    color: '#999999',
    fontWeight: '600',
  },
  selectButtonTextActive: {
    color: '#FFFFFF',
  },
  serviceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  serviceButton: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: '#1A1A1A',
    borderWidth: 2,
    borderColor: '#2A2A2A',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100,
    flex: 1,
    maxWidth: '48%',
  },
  serviceButtonActive: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  serviceIcon: {
    marginBottom: 8,
  },
  serviceButtonText: {
    fontSize: 13,
    color: '#999999',
    fontWeight: '700',
    textAlign: 'center',
  },
  serviceButtonTextActive: {
    color: '#FFFFFF',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    backgroundColor: '#1A1A1A',
    borderColor: '#2A2A2A',
    borderWidth: 2,
  },
  chipSelected: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  chipText: {
    color: '#999999',
    fontSize: 13,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: '#FFFFFF',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#1A1A1A',
    marginTop: 10,
  },
  toggleInfo: {
    flex: 1,
    marginRight: 15,
  },
  toggleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  toggleSubtitle: {
    fontSize: 13,
    color: '#999999',
  },
  saveButtonContainer: {
    paddingHorizontal: 20,
    marginTop: 30,
  },
  saveButton: {
    borderRadius: 16,
    paddingVertical: 6,
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  saveButtonContent: {
    paddingVertical: 8,
  },
  saveButtonLabel: {
    fontSize: 17,
    fontWeight: '700',
  },
  biometricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  biometricInfo: {
    flex: 1,
    marginRight: 15,
  },
  biometricTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  biometricSubtitle: {
    fontSize: 13,
    color: '#999999',
  },
  biometricUnavailable: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
  },
  biometricUnavailableText: {
    fontSize: 14,
    color: '#999999',
    marginLeft: 10,
    flex: 1,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1A1A1A',
    borderWidth: 2,
    borderColor: '#2A2A2A',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginTop: 8,
  },
  dropdownButtonText: {
    fontSize: 15,
    color: '#FFFFFF',
    flex: 1,
  },
  menuContent: {
    backgroundColor: '#1A1A1A',
    marginTop: 8,
    maxHeight: 400,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  menuScroll: {
    maxHeight: 400,
  },
  menuItem: {
    backgroundColor: '#1A1A1A',
    borderBottomWidth: 1,
    borderBottomColor: '#0A0A0A',
  },
  menuItemSelected: {
    backgroundColor: '#2A0A0A',
  },
  menuItemText: {
    color: '#CCCCCC',
    fontSize: 15,
  },
  menuItemTextSelected: {
    color: '#DC2626',
    fontWeight: '700',
  },
});

export default ProfileScreen;
