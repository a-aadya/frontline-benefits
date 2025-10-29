import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import { TextInput, Button, Title, Text, Surface, Card, Chip } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import CrisisButton from '../components/CrisisButton';

const InformationScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [selectedState, setSelectedState] = useState('');

  const usStates = [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware',
    'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky',
    'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi',
    'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico',
    'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania',
    'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont',
    'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'
  ];

  const handleContinue = () => {
    if (!selectedState) {
      alert('Please select your state to continue');
      return;
    }

    navigation.navigate('Services', {
      userName: name,
      userState: selectedState,
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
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
          
          <Title style={styles.headerTitle}>FrontLine Benefits</Title>
          <Text style={styles.tagline}>Connecting Veterans & First Responders to Resources Nationwide</Text>
          
          <Surface style={styles.statsRow} elevation={4}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>1,080+</Text>
              <Text style={styles.statLabel}>Resources</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>50</Text>
              <Text style={styles.statLabel}>States</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>24/7</Text>
              <Text style={styles.statLabel}>Support</Text>
            </View>
          </Surface>

          <Surface style={styles.stepIndicator} elevation={3}>
            <View style={styles.stepRow}>
              <View style={[styles.step, styles.stepActive]}>
                <Text style={styles.stepNumberActive}>1</Text>
                <Text style={styles.stepLabelActive}>Info</Text>
              </View>
              <View style={styles.stepLine} />
              <View style={styles.step}>
                <Text style={styles.stepNumber}>2</Text>
                <Text style={styles.stepLabel}>Services</Text>
              </View>
              <View style={styles.stepLine} />
              <View style={styles.step}>
                <Text style={styles.stepNumber}>3</Text>
                <Text style={styles.stepLabel}>Results</Text>
              </View>
            </View>
          </Surface>
        </LinearGradient>

        <View style={styles.content}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionNumber}>1</Text>
              <Text style={styles.sectionTitle}>Your Information</Text>
            </View>
            
            <Card style={styles.inputCard} elevation={2}>
              <Card.Content>
                <TextInput
                  label="Name (Optional)"
                  value={name}
                  onChangeText={setName}
                  style={styles.input}
                  mode="outlined"
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#0F172A"
                  textColor="#FFFFFF"
                  left={<TextInput.Icon icon="account" />}
                  placeholder="Enter your name"
                />
              </Card.Content>
            </Card>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionNumber}>2</Text>
              <Text style={styles.sectionTitle}>Select Your State *</Text>
            </View>
            
            <Text style={styles.sectionSubtitle}>
              Choose the state where you need resources
            </Text>

            <ScrollView style={styles.stateScroll} showsVerticalScrollIndicator={true}>
              <View style={styles.stateGrid}>
                {usStates.map((state) => (
                  <TouchableOpacity
                    key={state}
                    onPress={() => setSelectedState(state)}
                    style={[
                      styles.stateButton,
                      selectedState === state && styles.stateButtonSelected
                    ]}
                  >
                    <Text style={[
                      styles.stateButtonText,
                      selectedState === state && styles.stateButtonTextSelected
                    ]}>
                      {state}
                    </Text>
                    {selectedState === state && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {selectedState && (
            <Surface style={styles.summaryCard} elevation={3}>
              <View style={styles.summaryRow}>
                <View>
                  <Text style={styles.summaryLabel}>Selected State</Text>
                  <Text style={styles.summaryText}>{selectedState}</Text>
                </View>
                <Chip 
                  icon="map-marker" 
                  style={styles.summaryChip}
                  textStyle={styles.summaryChipText}
                >
                  {selectedState}
                </Chip>
              </View>
            </Surface>
          )}

          <Button
            mode="contained"
            onPress={handleContinue}
            style={styles.button}
            contentStyle={styles.buttonContent}
            labelStyle={styles.buttonLabel}
            icon="arrow-right"
            elevation={4}
            disabled={!selectedState}
          >
            Continue to Services
          </Button>

          <View style={styles.footer}>
            <Text style={styles.footerIcon}>🔒</Text>
            <Text style={styles.footerText}>
              All services are free and confidential for U.S. veterans
            </Text>
          </View>
        </View>
      </ScrollView>
      <CrisisButton />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
    marginBottom: 0,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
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
    width: 280,
    height: 80,
  },
  headerTitle: {
    fontSize: 38,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 15,
    color: '#E5E5E5',
    fontWeight: '500',
    marginBottom: 20,
  },
  statsRow: {
    backgroundColor: 'rgba(26, 26, 26, 0.95)',
    borderRadius: 18,
    padding: 18,
    width: '100%',
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#DC2626',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#999',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#333',
  },
  stepIndicator: {
    backgroundColor: 'rgba(26, 26, 26, 0.95)',
    borderRadius: 16,
    padding: 16,
    width: '100%',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  step: {
    alignItems: 'center',
    flex: 1,
  },
  stepActive: {
    transform: [{ scale: 1.1 }],
  },
  stepNumber: {
    width: 32,
    height: 32,
    backgroundColor: '#2A2A2A',
    color: '#999',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 32,
    borderRadius: 16,
    marginBottom: 4,
  },
  stepNumberActive: {
    width: 32,
    height: 32,
    backgroundColor: '#DC2626',
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 32,
    borderRadius: 16,
    marginBottom: 4,
  },
  stepLabel: {
    fontSize: 11,
    color: '#999',
    fontWeight: '600',
  },
  stepLabelActive: {
    fontSize: 11,
    color: '#DC2626',
    fontWeight: '700',
  },
  stepLine: {
    height: 2,
    flex: 0.5,
    backgroundColor: '#333',
    marginHorizontal: 8,
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionNumber: {
    width: 32,
    height: 32,
    backgroundColor: '#DC2626',
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 32,
    borderRadius: 16,
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#999',
    marginBottom: 16,
    marginLeft: 44,
  },
  inputCard: {
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    marginLeft: 44,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  input: {
    backgroundColor: '#0A0A0A',
  },
  stateScroll: {
    maxHeight: 400,
    marginLeft: 44,
  },
  stateGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stateButton: {
    backgroundColor: '#1A1A1A',
    borderWidth: 2,
    borderColor: '#333',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
    minWidth: '30%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateButtonSelected: {
    backgroundColor: '#2A0A0A',
    borderColor: '#DC2626',
    borderWidth: 3,
  },
  stateButtonText: {
    fontSize: 13,
    color: '#CCC',
    fontWeight: '600',
  },
  stateButtonTextSelected: {
    color: '#DC2626',
    fontWeight: '700',
  },
  checkmark: {
    fontSize: 16,
    color: '#DC2626',
    marginLeft: 4,
    fontWeight: 'bold',
  },
  summaryCard: {
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
    marginBottom: 4,
  },
  summaryText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  summaryChip: {
    backgroundColor: '#2A0A0A',
  },
  summaryChipText: {
    color: '#DC2626',
    fontWeight: '700',
  },
  button: {
    backgroundColor: '#DC2626',
    borderRadius: 14,
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonContent: {
    paddingVertical: 12,
  },
  buttonLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    padding: 16,
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  footerIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
    flex: 1,
  },
});

export default InformationScreen;
