import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { TextInput, Button, Checkbox, Title, Text, Surface } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import CrisisButton from '../components/CrisisButton';

const QuestionnaireScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [selectedNeeds, setSelectedNeeds] = useState({
    healthcare: false,
    housing: false,
    job_training: false,
    education: false,
    mental_health: false,
    financial: false,
  });

  const categories = [
    { key: 'healthcare', label: 'Healthcare', icon: '🏥' },
    { key: 'housing', label: 'Housing', icon: '🏠' },
    { key: 'job_training', label: 'Job Training / Employment', icon: '💼' },
    { key: 'education', label: 'Education', icon: '🎓' },
    { key: 'mental_health', label: 'Mental Health', icon: '🧠' },
    { key: 'financial', label: 'Financial / Debt Support', icon: '💰' },
  ];

  const handleToggleNeed = (key) => {
    setSelectedNeeds((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleFindResources = () => {
    const selected = Object.keys(selectedNeeds).filter((key) => selectedNeeds[key]);
    
    if (selected.length === 0) {
      alert('Please select at least one area of need');
      return;
    }

    navigation.navigate('Results', {
      selectedCategories: selected,
      location: location,
      userName: name,
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <LinearGradient
          colors={['#1E3A8A', '#2563EB']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <Text style={styles.headerIcon}>🇺🇸</Text>
          <Title style={styles.headerTitle}>OneVeteran</Title>
          <Text style={styles.tagline}>Find help. Faster.</Text>
        </LinearGradient>

        <Title style={styles.title}>How can we help you today?</Title>

        <TextInput
          label="Name (Optional)"
          value={name}
          onChangeText={setName}
          style={styles.input}
          mode="outlined"
          outlineColor="#CBD5E1"
          activeOutlineColor="#1E3A8A"
          left={<TextInput.Icon icon="account" />}
        />

        <TextInput
          label="Location (City or ZIP Code)"
          value={location}
          onChangeText={setLocation}
          style={styles.input}
          mode="outlined"
          placeholder="e.g., Los Angeles, CA or 90001"
          outlineColor="#CBD5E1"
          activeOutlineColor="#1E3A8A"
          left={<TextInput.Icon icon="map-marker" />}
        />

        <Text style={styles.sectionTitle}>Select Areas of Need:</Text>

        <Surface style={styles.categoriesContainer} elevation={1}>
          {categories.map((category) => (
            <View 
              key={category.key} 
              style={[
                styles.checkboxRow,
                selectedNeeds[category.key] && styles.checkboxRowSelected
              ]}
            >
              <Text style={styles.categoryIcon}>{category.icon}</Text>
              <Checkbox
                status={selectedNeeds[category.key] ? 'checked' : 'unchecked'}
                onPress={() => handleToggleNeed(category.key)}
                color="#1E3A8A"
              />
              <Text 
                style={styles.checkboxLabel} 
                onPress={() => handleToggleNeed(category.key)}
              >
                {category.label}
              </Text>
            </View>
          ))}
        </Surface>

        <Button
          mode="contained"
          onPress={handleFindResources}
          style={styles.button}
          contentStyle={styles.buttonContent}
          labelStyle={styles.buttonLabel}
          icon="magnify"
        >
          Find Resources
        </Button>

        <Text style={styles.footerText}>
          All services are free and confidential for U.S. veterans
        </Text>
      </ScrollView>
      <CrisisButton />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
    marginBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  headerIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  tagline: {
    fontSize: 18,
    color: '#FEE2E2',
    fontStyle: 'italic',
    fontWeight: '500',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E3A8A',
    marginBottom: 20,
    marginHorizontal: 16,
    textAlign: 'center',
  },
  input: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E3A8A',
    marginTop: 8,
    marginBottom: 12,
    marginHorizontal: 16,
  },
  categoriesContainer: {
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 8,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 4,
  },
  checkboxRowSelected: {
    backgroundColor: '#EFF6FF',
  },
  categoryIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#333',
    marginLeft: 8,
    flex: 1,
  },
  button: {
    marginHorizontal: 16,
    marginTop: 24,
    backgroundColor: '#1E3A8A',
    borderRadius: 12,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonContent: {
    paddingVertical: 10,
  },
  buttonLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  footerText: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    marginTop: 20,
    marginHorizontal: 32,
    fontStyle: 'italic',
  },
});

export default QuestionnaireScreen;
