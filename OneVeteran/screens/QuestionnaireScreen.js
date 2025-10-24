import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image } from 'react-native';
import { TextInput, Button, Checkbox, Title, Text } from 'react-native-paper';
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
    { key: 'healthcare', label: 'Healthcare' },
    { key: 'housing', label: 'Housing' },
    { key: 'job_training', label: 'Job Training / Employment' },
    { key: 'education', label: 'Education' },
    { key: 'mental_health', label: 'Mental Health' },
    { key: 'financial', label: 'Financial / Debt Support' },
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
        <View style={styles.header}>
          <Title style={styles.headerTitle}>OneVeteran</Title>
          <Text style={styles.tagline}>Find help. Faster.</Text>
        </View>

        <Title style={styles.title}>How can we help you today?</Title>

        <TextInput
          label="Name (Optional)"
          value={name}
          onChangeText={setName}
          style={styles.input}
          mode="outlined"
          outlineColor="#1E3A8A"
          activeOutlineColor="#1E3A8A"
        />

        <TextInput
          label="Location (City or ZIP Code)"
          value={location}
          onChangeText={setLocation}
          style={styles.input}
          mode="outlined"
          placeholder="e.g., Los Angeles, CA or 90001"
          outlineColor="#1E3A8A"
          activeOutlineColor="#1E3A8A"
        />

        <Text style={styles.sectionTitle}>Select Areas of Need:</Text>

        {categories.map((category) => (
          <View key={category.key} style={styles.checkboxRow}>
            <Checkbox
              status={selectedNeeds[category.key] ? 'checked' : 'unchecked'}
              onPress={() => handleToggleNeed(category.key)}
              color="#1E3A8A"
            />
            <Text style={styles.checkboxLabel} onPress={() => handleToggleNeed(category.key)}>
              {category.label}
            </Text>
          </View>
        ))}

        <Button
          mode="contained"
          onPress={handleFindResources}
          style={styles.button}
          contentStyle={styles.buttonContent}
          labelStyle={styles.buttonLabel}
        >
          Find Resources
        </Button>
      </ScrollView>
      <CrisisButton />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 16,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1E3A8A',
  },
  tagline: {
    fontSize: 16,
    color: '#B91C1C',
    fontStyle: 'italic',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E3A8A',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E3A8A',
    marginTop: 8,
    marginBottom: 12,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#333',
    marginLeft: 8,
  },
  button: {
    marginTop: 24,
    backgroundColor: '#1E3A8A',
  },
  buttonContent: {
    paddingVertical: 8,
  },
  buttonLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default QuestionnaireScreen;
