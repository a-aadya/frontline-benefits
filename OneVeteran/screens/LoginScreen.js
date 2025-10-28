import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Title, Text, Surface, Card } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

const LoginScreen = ({ navigation }) => {
  const { login, apiUrl } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState('');
  const [showBiometricOption, setShowBiometricOption] = useState(false);

  useEffect(() => {
    checkBiometricSetup();
  }, []);

  const checkBiometricSetup = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      const biometricEnabled = await AsyncStorage.getItem('biometricEnabled');
      const savedEmail = await AsyncStorage.getItem('savedEmail');
      const savedToken = await AsyncStorage.getItem('authToken');
      
      // Require all three: hardware support, enabled preference, and valid token
      const available = compatible && enrolled && biometricEnabled === 'true' && savedEmail && savedToken;
      
      // If biometric is enabled but token is missing, reset biometric state
      if (biometricEnabled === 'true' && !savedToken) {
        await AsyncStorage.setItem('biometricEnabled', 'false');
        await AsyncStorage.removeItem('savedEmail');
        setBiometricAvailable(false);
        setShowBiometricOption(false);
        return;
      }
      
      setBiometricAvailable(available);
      setShowBiometricOption(available);
      
      if (available) {
        const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
        if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
          setBiometricType('Face ID');
        } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
          setBiometricType('Fingerprint');
        } else {
          setBiometricType('Biometric');
        }
        
        setEmail(savedEmail);
      }
    } catch (error) {
      console.error('Error checking biometric setup:', error);
    }
  };

  const handleBiometricLogin = async () => {
    try {
      setLoading(true);
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: `Sign in to OneVeteran with ${biometricType}`,
        fallbackLabel: 'Use password instead',
      });

      if (result.success) {
        const savedEmail = await AsyncStorage.getItem('savedEmail');
        const savedToken = await AsyncStorage.getItem('authToken');
        
        if (!savedToken || !savedEmail) {
          // Token is missing, clear biometric state
          alert('Session expired. Please login with your password.');
          await AsyncStorage.setItem('biometricEnabled', 'false');
          await AsyncStorage.removeItem('savedEmail');
          setShowBiometricOption(false);
          setLoading(false);
          return;
        }
        
        const verifyResponse = await fetch(`${apiUrl}/api/auth/verify`, {
          headers: {
            'Authorization': `Bearer ${savedToken}`
          }
        });

        if (verifyResponse.ok) {
          const data = await verifyResponse.json();
          await login(data.user, savedToken);
        } else {
          // Token is invalid or expired, clear biometric state
          alert('Session expired. Please login with your password.');
          await AsyncStorage.setItem('biometricEnabled', 'false');
          await AsyncStorage.removeItem('savedEmail');
          setShowBiometricOption(false);
        }
      } else {
        alert(`${biometricType} authentication failed`);
      }
    } catch (error) {
      console.error('Biometric login error:', error);
      alert('Biometric login failed. Please use password.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      alert('Please enter both email and password');
      return;
    }

    setLoading(true);

    try {
      const loginUrl = `${apiUrl}/api/auth/login`;
      console.log('🔐 Attempting login to:', loginUrl);
      
      const response = await fetch(loginUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      console.log('📡 Response status:', response.status);
      const data = await response.json();
      console.log('📦 Response data:', data);

      if (!response.ok) {
        alert(data.error || 'Login failed');
        setLoading(false);
        return;
      }

      console.log('✅ Login successful');
      
      await login(data.user, data.token);
      
    } catch (error) {
      console.error('❌ Login error details:', error);
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      alert(`Network error: ${error.message}\n\nAPI URL: ${apiUrl}\n\nPlease check the console for details.`);
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <LinearGradient
          colors={['#001F3F', '#0F172A', '#450a0a', '#7f1d1d']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View style={styles.logoContainer}>
            <Image 
              source={require('../assets/images/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Title style={styles.title}>Welcome Back</Title>
          <Text style={styles.subtitle}>Sign in to access your veteran resources</Text>
        </LinearGradient>

        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.formTitle}>Login to Your Account</Title>
            
            {showBiometricOption && (
              <Button
                mode="outlined"
                onPress={handleBiometricLogin}
                disabled={loading}
                style={styles.biometricButton}
                contentStyle={styles.biometricButtonContent}
                labelStyle={styles.biometricButtonLabel}
                icon={() => <Ionicons name={biometricType === 'Face ID' ? 'scan' : 'finger-print'} size={24} color="#DC2626" />}
              >
                Sign in with {biometricType}
              </Button>
            )}

            {showBiometricOption && (
              <View style={styles.dividerContainer}>
                <View style={styles.divider} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.divider} />
              </View>
            )}
            
            <TextInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
              mode="outlined"
              left={<TextInput.Icon icon="email" color="#DC2626" />}
              theme={{
                colors: {
                  primary: '#DC2626',
                  text: '#FFFFFF',
                  placeholder: '#999',
                  background: '#000000',
                  surface: '#000000',
                }
              }}
              outlineColor="#2A2A2A"
              activeOutlineColor="#DC2626"
              textColor="#FFFFFF"
              placeholderTextColor="#999"
            />
            
            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              style={styles.input}
              mode="outlined"
              left={<TextInput.Icon icon="lock" color="#DC2626" />}
              theme={{
                colors: {
                  primary: '#DC2626',
                  text: '#FFFFFF',
                  placeholder: '#999',
                  background: '#000000',
                  surface: '#000000',
                }
              }}
              outlineColor="#2A2A2A"
              activeOutlineColor="#DC2626"
              textColor="#FFFFFF"
              placeholderTextColor="#999"
            />
            
            <Button
              mode="contained"
              onPress={handleLogin}
              loading={loading && !showBiometricOption}
              disabled={loading}
              style={styles.button}
              contentStyle={styles.buttonContent}
              labelStyle={styles.buttonLabel}
              buttonColor="#DC2626"
            >
              Sign In
            </Button>
            
            <View style={styles.signupContainer}>
              <Text style={styles.signupText}>Don't have an account? </Text>
              <Text 
                style={styles.signupLink}
                onPress={() => navigation.navigate('Signup')}
              >
                Sign Up
              </Text>
            </View>
          </Card.Content>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  logoContainer: {
    backgroundColor: 'rgba(220, 38, 38, 0.1)',
    borderRadius: 75,
    padding: 15,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#DC2626',
  },
  logo: {
    width: 100,
    height: 100,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#CCC',
    textAlign: 'center',
  },
  card: {
    margin: 20,
    backgroundColor: '#1A1A1A',
    borderRadius: 15,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
    textAlign: 'center',
  },
  biometricButton: {
    marginBottom: 10,
    borderColor: '#DC2626',
    borderWidth: 2,
    borderRadius: 8,
  },
  biometricButtonContent: {
    paddingVertical: 8,
  },
  biometricButtonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#DC2626',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#2A2A2A',
  },
  dividerText: {
    marginHorizontal: 15,
    color: '#999',
    fontSize: 14,
  },
  input: {
    marginBottom: 16,
    backgroundColor: '#000000',
  },
  button: {
    marginTop: 10,
    marginBottom: 20,
    borderRadius: 8,
    elevation: 4,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText: {
    color: '#999',
    fontSize: 14,
  },
  signupLink: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default LoginScreen;
