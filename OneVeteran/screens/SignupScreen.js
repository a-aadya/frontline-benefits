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

      console.log('User saved to storage:', newUser.email);
      console.log('Total users now:', users.length);

      // Verify it was saved
      const verification = await AsyncStorage.getItem('users');
      const savedUsers = verification ? JSON.parse(verification) : [];
      console.log('Verification - users in storage:', savedUsers.length);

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
          
          <Title style={styles.headerTitle}>Join OneVeteran</Title>
          <Text style={styles.tagline}>Create your account to access exclusive benefits</Text>
        </LinearGradient>

        <View style={styles.content}>
          <Card style={styles.signupCard} elevation={8}>
            <Card.Content>
              <Text style={styles.cardTitle}>Create Your Account</Text>

              <TextInput
                label="Veteran ID Card Number (Optional)"
                value={formData.veteranId}
                onChangeText={(text) => setFormData({...formData, veteranId: text})}
                style={styles.input}
                mode="outlined"
                outlineColor="#333"
                activeOutlineColor="#DC2626"
                textColor="#FFFFFF"
                left={<TextInput.Icon icon="card-account-details" color="#DC2626" />}
                placeholder="Enter your VA ID number (optional)"
                placeholderTextColor="#666"
                theme={{ colors: { onSurfaceVariant: '#999' } }}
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
                outlineColor="#333"
                activeOutlineColor="#DC2626"
                textColor="#FFFFFF"
                left={<TextInput.Icon icon="account" color="#DC2626" />}
                theme={{ colors: { onSurfaceVariant: '#999' } }}
              />

              <TextInput
                label="Email *"
                value={formData.email}
                onChangeText={(text) => setFormData({...formData, email: text})}
                style={styles.input}
                mode="outlined"
                keyboardType="email-address"
                autoCapitalize="none"
                outlineColor="#333"
                activeOutlineColor="#DC2626"
                textColor="#FFFFFF"
                left={<TextInput.Icon icon="email" color="#DC2626" />}
                theme={{ colors: { onSurfaceVariant: '#999' } }}
              />

              <View style={styles.nameRow}>
                <TextInput
                  label="First Name"
                  value={formData.firstName}
                  onChangeText={(text) => setFormData({...formData, firstName: text})}
                  style={[styles.input, styles.halfInput]}
                  mode="outlined"
                  outlineColor="#333"
                  activeOutlineColor="#DC2626"
                  textColor="#FFFFFF"
                  theme={{ colors: { onSurfaceVariant: '#999' } }}
                />
                <TextInput
                  label="Last Name"
                  value={formData.lastName}
                  onChangeText={(text) => setFormData({...formData, lastName: text})}
                  style={[styles.input, styles.halfInput]}
                  mode="outlined"
                  outlineColor="#333"
                  activeOutlineColor="#DC2626"
                  textColor="#FFFFFF"
                  theme={{ colors: { onSurfaceVariant: '#999' } }}
                />
              </View>

              <TextInput
                label="Password *"
                value={formData.password}
                onChangeText={(text) => setFormData({...formData, password: text})}
                style={styles.input}
                mode="outlined"
                secureTextEntry
                outlineColor="#333"
                activeOutlineColor="#DC2626"
                textColor="#FFFFFF"
                left={<TextInput.Icon icon="lock" color="#DC2626" />}
                theme={{ colors: { onSurfaceVariant: '#999' } }}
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
                outlineColor="#333"
                activeOutlineColor="#DC2626"
                textColor="#FFFFFF"
                left={<TextInput.Icon icon="lock-check" color="#DC2626" />}
                theme={{ colors: { onSurfaceVariant: '#999' } }}
              />

              <Button
                mode="contained"
                onPress={handleSignup}
                style={styles.signupButton}
                contentStyle={styles.buttonContent}
                labelStyle={styles.buttonLabel}
                loading={loading}
                disabled={loading}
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

          <Surface style={styles.infoCard} elevation={4}>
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
    backgroundColor: '#000000',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 35,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  logoContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: 24,
    padding: 18,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: 'rgba(220, 38, 38, 0.5)',
  },
  logo: {
    width: 240,
    height: 70,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 15,
    color: '#E5E5E5',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  signupCard: {
    backgroundColor: '#1A1A1A',
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    marginBottom: 4,
    backgroundColor: '#0A0A0A',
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
    color: '#999',
  },
  signupButton: {
    backgroundColor: '#DC2626',
    borderRadius: 12,
    marginTop: 16,
    elevation: 4,
  },
  buttonContent: {
    paddingVertical: 10,
  },
  buttonLabel: {
    fontSize: 17,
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
    color: '#999',
  },
  loginLink: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#DC2626',
  },
  infoCard: {
    backgroundColor: '#1A1A1A',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  infoIcon: {
    fontSize: 22,
    marginRight: 12,
  },
  infoText: {
    fontSize: 13,
    color: '#999',
    flex: 1,
  },
});

export default SignupScreen;
