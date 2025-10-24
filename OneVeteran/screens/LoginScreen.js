import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Title, Text, Surface, Card } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';

const LoginScreen = ({ navigation }) => {
  const { login, apiUrl } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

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
      
      // Login using context with user data and token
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
              loading={loading}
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
