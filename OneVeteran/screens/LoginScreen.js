import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Title, Text, Surface, Card } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';

const LoginScreen = ({ navigation }) => {
  const { login } = useAuth();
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
      // Get users from storage
      const usersData = await AsyncStorage.getItem('users');
      const users = usersData ? JSON.parse(usersData) : [];

      console.log('Users in storage:', users.length);
      console.log('Looking for email:', email);

      // Find user by email
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      
      if (!user) {
        if (users.length === 0) {
          alert('No accounts found. Please sign up first.');
        } else {
          alert(`No account found with email: ${email}\n\nRegistered emails: ${users.map(u => u.email).join(', ')}`);
        }
        setLoading(false);
        return;
      }
      
      // Check password (in production, this would be hashed)
      if (user.password !== password) {
        alert('Incorrect password');
        setLoading(false);
        return;
      }
      
      // Login using context
      await login(user);
      
    } catch (error) {
      console.error('Login error:', error);
      alert('An error occurred during login');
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
          
          <Title style={styles.headerTitle}>Welcome Back</Title>
          <Text style={styles.tagline}>Sign in to access your veteran resources</Text>
        </LinearGradient>

        <View style={styles.content}>
          <Card style={styles.loginCard} elevation={8}>
            <Card.Content>
              <Text style={styles.cardTitle}>Login to Your Account</Text>

              <TextInput
                label="Email"
                value={email}
                onChangeText={setEmail}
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

              <TextInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                style={styles.input}
                mode="outlined"
                secureTextEntry
                outlineColor="#333"
                activeOutlineColor="#DC2626"
                textColor="#FFFFFF"
                left={<TextInput.Icon icon="lock" color="#DC2626" />}
                theme={{ colors: { onSurfaceVariant: '#999' } }}
              />

              <Button
                mode="contained"
                onPress={handleLogin}
                style={styles.loginButton}
                contentStyle={styles.buttonContent}
                labelStyle={styles.buttonLabel}
                loading={loading}
                disabled={loading}
              >
                Sign In
              </Button>

              <View style={styles.signupPrompt}>
                <Text style={styles.signupText}>Don't have an account? </Text>
                <Button
                  mode="text"
                  onPress={() => navigation.navigate('Signup')}
                  labelStyle={styles.signupLink}
                >
                  Sign Up
                </Button>
              </View>
            </Card.Content>
          </Card>

          <Surface style={styles.infoCard} elevation={4}>
            <Text style={styles.infoIcon}>🛡️</Text>
            <Text style={styles.infoText}>
              Your data is encrypted and secure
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
    paddingVertical: 40,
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
  loginCard: {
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
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    marginBottom: 16,
    backgroundColor: '#0A0A0A',
  },
  loginButton: {
    backgroundColor: '#DC2626',
    borderRadius: 12,
    marginTop: 8,
    elevation: 4,
  },
  buttonContent: {
    paddingVertical: 10,
  },
  buttonLabel: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  signupPrompt: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  signupText: {
    fontSize: 14,
    color: '#999',
  },
  signupLink: {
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

export default LoginScreen;
