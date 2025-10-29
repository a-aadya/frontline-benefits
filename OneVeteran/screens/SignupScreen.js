import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Title, Text, Surface, Card, HelperText } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';

const SignupScreen = ({ navigation }) => {
  const { login, apiUrl } = useAuth();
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
      console.log('Signing up at:', `${apiUrl}/api/auth/signup`);
      
      const response = await fetch(`${apiUrl}/api/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password,
          veteranId: formData.veteranId || null,
          firstName: formData.firstName || null,
          lastName: formData.lastName || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || 'Signup failed');
        setLoading(false);
        return;
      }

      console.log('✅ Signup successful');

      // Login using context with user data and token
      await login(data.user, data.token);
      
      alert('Account created successfully! Welcome to FrontLine Benefits.');

    } catch (error) {
      console.error('Signup error:', error);
      alert('Network error. Please check your connection and try again.');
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
          <Title style={styles.title}>Join FrontLine Benefits</Title>
          <Text style={styles.subtitle}>Create your account to access veteran & first responder resources</Text>
        </LinearGradient>

        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.formTitle}>Create Your Account</Title>
            
            <TextInput
              label="Username *"
              value={formData.username}
              onChangeText={(text) => setFormData({ ...formData, username: text })}
              autoCapitalize="none"
              style={styles.input}
              mode="outlined"
              left={<TextInput.Icon icon="account" color="#DC2626" />}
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
              label="Email *"
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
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
              label="Password *"
              value={formData.password}
              onChangeText={(text) => setFormData({ ...formData, password: text })}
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
            <HelperText type="info" style={styles.helperText}>
              Minimum 6 characters
            </HelperText>

            <TextInput
              label="Confirm Password *"
              value={formData.confirmPassword}
              onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
              secureTextEntry
              style={styles.input}
              mode="outlined"
              left={<TextInput.Icon icon="lock-check" color="#DC2626" />}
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
              label="Veteran ID Card Number (Optional)"
              value={formData.veteranId}
              onChangeText={(text) => setFormData({ ...formData, veteranId: text })}
              autoCapitalize="characters"
              style={styles.input}
              mode="outlined"
              left={<TextInput.Icon icon="card-account-details" color="#DC2626" />}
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
            <HelperText type="info" style={styles.helperText}>
              8-20 characters (Optional - skip if you don't have one)
            </HelperText>

            <TextInput
              label="First Name (Optional)"
              value={formData.firstName}
              onChangeText={(text) => setFormData({ ...formData, firstName: text })}
              autoCapitalize="words"
              style={styles.input}
              mode="outlined"
              left={<TextInput.Icon icon="account-outline" color="#DC2626" />}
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
              label="Last Name (Optional)"
              value={formData.lastName}
              onChangeText={(text) => setFormData({ ...formData, lastName: text })}
              autoCapitalize="words"
              style={styles.input}
              mode="outlined"
              left={<TextInput.Icon icon="account-outline" color="#DC2626" />}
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
              onPress={handleSignup}
              loading={loading}
              disabled={loading}
              style={styles.button}
              contentStyle={styles.buttonContent}
              labelStyle={styles.buttonLabel}
              buttonColor="#DC2626"
            >
              Create Account
            </Button>

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Already have an account? </Text>
              <Text 
                style={styles.loginLink}
                onPress={() => navigation.navigate('Login')}
              >
                Sign In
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
  input: {
    marginBottom: 8,
    backgroundColor: '#000000',
  },
  helperText: {
    color: '#999',
    marginBottom: 8,
  },
  button: {
    marginTop: 20,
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
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    color: '#999',
    fontSize: 14,
  },
  loginLink: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default SignupScreen;
