import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Title, Text, Surface, Card, HelperText } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';

const SignupScreen = ({ navigation }) => {
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    veteranId: '',
    firstName: '',
    lastName: '',
  });
  const [loading, setLoading] = useState(false);

  const validateEmail = (email) => {
    return email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  };

  const validateVeteranId = (id) => {
    // Simple validation - in production, this would verify against VA database
    return id.length >= 8 && id.length <= 20;
  };

  const handleSignup = async () => {
    // Validation
    if (!formData.username || !formData.email || !formData.password) {
      alert('Please fill in all required fields');
      return;
    }

    if (!validateEmail(formData.email)) {
      alert('Please enter a valid email address');
      return;
    }

    if (formData.password.length < 6) {
      alert('Password must be at least 6 characters');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    if (formData.veteranId && !validateVeteranId(formData.veteranId)) {
      alert('Please enter a valid Veteran ID Card number (8-20 characters)');
      return;
    }

    setLoading(true);

    try {
      // Get existing users
      const usersData = await AsyncStorage.getItem('users');
      const users = usersData ? JSON.parse(usersData) : [];

      // Check if user already exists
      if (users.some(u => u.email.toLowerCase() === formData.email.toLowerCase())) {
        alert('An account with this email already exists');
        setLoading(false);
        return;
      }

      if (users.some(u => u.username.toLowerCase() === formData.username.toLowerCase())) {
        alert('This username is already taken');
        setLoading(false);
        return;
      }

      if (formData.veteranId && users.some(u => u.veteranId === formData.veteranId)) {
        alert('This Veteran ID is already registered');
        setLoading(false);
        return;
      }

      // Create new user
      const newUser = {
        id: Date.now().toString(),
        username: formData.username,
        email: formData.email,
        password: formData.password, // In production, this would be hashed
        veteranId: formData.veteranId,
        firstName: formData.firstName,
        lastName: formData.lastName,
        createdAt: new Date().toISOString(),
      };

      // Save user
      users.push(newUser);
      await AsyncStorage.setItem('users', JSON.stringify(users));

      // Login using context
      await login(newUser);
      
      alert('Account created successfully! Welcome to OneVeteran.');

    } catch (error) {
      console.error('Signup error:', error);
      alert('An error occurred during signup');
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
          colors={['#0F172A', '#1E293B', '#334155']}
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
          
          <Title style={styles.headerTitle}>Join OneVeteran</Title>
          <Text style={styles.tagline}>Create your account to access exclusive benefits</Text>
        </LinearGradient>

        <View style={styles.content}>
          <Card style={styles.signupCard} elevation={4}>
            <Card.Content>
              <Text style={styles.cardTitle}>Create Your Account</Text>

              <TextInput
                label="Veteran ID Card Number (Optional)"
                value={formData.veteranId}
                onChangeText={(text) => setFormData({...formData, veteranId: text})}
                style={styles.input}
                mode="outlined"
                outlineColor="#E2E8F0"
                activeOutlineColor="#DC2626"
                left={<TextInput.Icon icon="card-account-details" />}
                placeholder="Enter your VA ID number (optional)"
              />
              <HelperText type="info" style={styles.helperText}>
                Optional - helps verify veteran status
              </HelperText>
              
              <TextInput
                label="Username *"
                value={formData.username}
                onChangeText={(text) => setFormData({...formData, username: text})}
                style={styles.input}
                mode="outlined"
                autoCapitalize="none"
                outlineColor="#E2E8F0"
                activeOutlineColor="#DC2626"
                left={<TextInput.Icon icon="account" />}
              />

              <TextInput
                label="Email *"
                value={formData.email}
                onChangeText={(text) => setFormData({...formData, email: text})}
                style={styles.input}
                mode="outlined"
                keyboardType="email-address"
                autoCapitalize="none"
                outlineColor="#E2E8F0"
                activeOutlineColor="#DC2626"
                left={<TextInput.Icon icon="email" />}
              />

              <View style={styles.nameRow}>
                <TextInput
                  label="First Name"
                  value={formData.firstName}
                  onChangeText={(text) => setFormData({...formData, firstName: text})}
                  style={[styles.input, styles.halfInput]}
                  mode="outlined"
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#DC2626"
                />
                <TextInput
                  label="Last Name"
                  value={formData.lastName}
                  onChangeText={(text) => setFormData({...formData, lastName: text})}
                  style={[styles.input, styles.halfInput]}
                  mode="outlined"
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#DC2626"
                />
              </View>

              <TextInput
                label="Password *"
                value={formData.password}
                onChangeText={(text) => setFormData({...formData, password: text})}
                style={styles.input}
                mode="outlined"
                secureTextEntry
                outlineColor="#E2E8F0"
                activeOutlineColor="#DC2626"
                left={<TextInput.Icon icon="lock" />}
              />
              <HelperText type="info" style={styles.helperText}>
                Minimum 6 characters
              </HelperText>

              <TextInput
                label="Confirm Password *"
                value={formData.confirmPassword}
                onChangeText={(text) => setFormData({...formData, confirmPassword: text})}
                style={styles.input}
                mode="outlined"
                secureTextEntry
                outlineColor="#E2E8F0"
                activeOutlineColor="#DC2626"
                left={<TextInput.Icon icon="lock-check" />}
              />

              <Button
                mode="contained"
                onPress={handleSignup}
                style={styles.signupButton}
                contentStyle={styles.buttonContent}
                labelStyle={styles.buttonLabel}
                loading={loading}
                disabled={loading}
                elevation={2}
              >
                Create Account
              </Button>

              <View style={styles.loginPrompt}>
                <Text style={styles.loginText}>Already have an account? </Text>
                <Button
                  mode="text"
                  onPress={() => navigation.navigate('Login')}
                  labelStyle={styles.loginLink}
                >
                  Sign In
                </Button>
              </View>
            </Card.Content>
          </Card>

          <Surface style={styles.infoCard} elevation={2}>
            <Text style={styles.infoIcon}>🔒</Text>
            <Text style={styles.infoText}>
              Your information is secure and will only be used to verify your veteran status
            </Text>
          </Surface>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  logoContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'rgba(220, 38, 38, 0.3)',
  },
  logo: {
    width: 240,
    height: 70,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 14,
    color: '#F1F5F9',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  signupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    marginBottom: 4,
    backgroundColor: '#FFFFFF',
  },
  halfInput: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 12,
  },
  helperText: {
    fontSize: 11,
    marginBottom: 12,
    marginTop: -4,
  },
  signupButton: {
    backgroundColor: '#DC2626',
    borderRadius: 12,
    marginTop: 16,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginPrompt: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  loginText: {
    fontSize: 14,
    color: '#64748B',
  },
  loginLink: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#DC2626',
  },
  infoCard: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  infoText: {
    fontSize: 12,
    color: '#64748B',
    flex: 1,
  },
});

export default SignupScreen;
