import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Button, Checkbox, Title, Text, Surface, Card, Chip } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import CrisisButton from '../components/CrisisButton';

const ServicesScreen = ({ route, navigation }) => {
  const { userName, userState } = route.params || {};
  const [selectedNeeds, setSelectedNeeds] = useState({
    healthcare: false,
    housing: false,
    job_training: false,
    education: false,
    mental_health: false,
    financial: false,
  });

  const categories = [
    { key: 'healthcare', label: 'Healthcare', icon: '🏥', description: 'Medical services & treatment' },
    { key: 'housing', label: 'Housing', icon: '🏠', description: 'Shelter & housing assistance' },
    { key: 'job_training', label: 'Employment', icon: '💼', description: 'Job training & placement' },
    { key: 'education', label: 'Education', icon: '🎓', description: 'Educational benefits & programs' },
    { key: 'mental_health', label: 'Mental Health', icon: '🧠', description: 'Counseling & support services' },
    { key: 'financial', label: 'Financial', icon: '💰', description: 'Financial aid & debt support' },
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
      alert('Please select at least one service to continue');
      return;
    }

    navigation.navigate('Results', {
      selectedCategories: selected,
      location: userState,
      userName: userName,
    });
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const selectedCount = Object.values(selectedNeeds).filter(Boolean).length;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={['#001F3F', '#0F172A', '#450a0a', '#7f1d1d']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <Title style={styles.headerTitle}>Select Services</Title>
          <Text style={styles.tagline}>Choose all the resources you need</Text>
          
          <Surface style={styles.stepIndicator} elevation={3}>
            <View style={styles.stepRow}>
              <View style={styles.step}>
                <Text style={styles.stepNumberComplete}>✓</Text>
                <Text style={styles.stepLabelComplete}>Info</Text>
              </View>
              <View style={[styles.stepLine, styles.stepLineComplete]} />
              <View style={[styles.step, styles.stepActive]}>
                <Text style={styles.stepNumberActive}>2</Text>
                <Text style={styles.stepLabelActive}>Services</Text>
              </View>
              <View style={styles.stepLine} />
              <View style={styles.step}>
                <Text style={styles.stepNumber}>3</Text>
                <Text style={styles.stepLabel}>Results</Text>
              </View>
            </View>
          </Surface>

          {userState && (
            <Surface style={styles.locationBadge} elevation={2}>
              <Text style={styles.locationIcon}>📍</Text>
              <Text style={styles.locationText}>{userState}</Text>
            </Surface>
          )}
        </LinearGradient>

        <View style={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>What services do you need?</Text>
            <Text style={styles.sectionSubtitle}>
              Select all categories that apply to your situation
            </Text>

            <View style={styles.categoriesGrid}>
              {categories.map((category) => (
                <Card 
                  key={category.key}
                  style={[
                    styles.categoryCard,
                    selectedNeeds[category.key] && styles.categoryCardSelected
                  ]}
                  onPress={() => handleToggleNeed(category.key)}
                  elevation={selectedNeeds[category.key] ? 6 : 2}
                >
                  <Card.Content style={styles.categoryContent}>
                    <View style={styles.categoryHeader}>
                      <Text style={styles.categoryIcon}>{category.icon}</Text>
                      <Checkbox
                        status={selectedNeeds[category.key] ? 'checked' : 'unchecked'}
                        onPress={() => handleToggleNeed(category.key)}
                        color="#DC2626"
                      />
                    </View>
                    <Text 
                      style={[
                        styles.categoryLabel,
                        selectedNeeds[category.key] && styles.categoryLabelSelected
                      ]}
                    >
                      {category.label}
                    </Text>
                    <Text style={styles.categoryDescription}>
                      {category.description}
                    </Text>
                  </Card.Content>
                </Card>
              ))}
            </View>
          </View>

          <Surface style={styles.summaryCard} elevation={3}>
            <View style={styles.summaryRow}>
              <View>
                <Text style={styles.summaryLabel}>Services Selected</Text>
                <Text style={styles.summaryText}>
                  {selectedCount} {selectedCount === 1 ? 'service' : 'services'} selected
                </Text>
              </View>
              <Chip 
                icon="check-circle" 
                style={styles.summaryChip}
                textStyle={styles.summaryChipText}
              >
                {selectedCount}
              </Chip>
            </View>
          </Surface>

          <View style={styles.buttonRow}>
            <Button
              mode="outlined"
              onPress={handleBack}
              style={styles.backButton}
              contentStyle={styles.buttonContent}
              labelStyle={styles.backButtonLabel}
              icon="arrow-left"
            >
              Back
            </Button>

            <Button
              mode="contained"
              onPress={handleFindResources}
              style={styles.button}
              contentStyle={styles.buttonContent}
              labelStyle={styles.buttonLabel}
              icon="magnify"
              elevation={4}
              disabled={selectedCount === 0}
            >
              Find Resources
            </Button>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerIcon}>ℹ️</Text>
            <Text style={styles.footerText}>
              You can select multiple services to find all the resources you need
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
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 15,
    color: '#F1F5F9',
    fontWeight: '500',
    marginBottom: 20,
  },
  stepIndicator: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 16,
    padding: 16,
    width: '100%',
    marginBottom: 12,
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
    backgroundColor: '#E2E8F0',
    color: '#64748B',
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
  stepNumberComplete: {
    width: 32,
    height: 32,
    backgroundColor: '#10B981',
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
    color: '#64748B',
    fontWeight: '600',
  },
  stepLabelActive: {
    fontSize: 11,
    color: '#DC2626',
    fontWeight: '700',
  },
  stepLabelComplete: {
    fontSize: 11,
    color: '#10B981',
    fontWeight: '700',
  },
  stepLine: {
    height: 2,
    flex: 0.5,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 8,
  },
  stepLineComplete: {
    backgroundColor: '#10B981',
  },
  locationBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  locationText: {
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '700',
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 20,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    width: '48%',
    backgroundColor: '#000510',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#1A3A5A',
  },
  categoryCardSelected: {
    borderColor: '#DC2626',
    backgroundColor: '#000510',
  },
  categoryContent: {
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryIcon: {
    fontSize: 36,
  },
  categoryLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  categoryLabelSelected: {
    color: '#FFFFFF',
  },
  categoryDescription: {
    fontSize: 12,
    color: '#E0E0E0',
    lineHeight: 16,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 4,
  },
  summaryText: {
    fontSize: 16,
    color: '#0F172A',
    fontWeight: '700',
  },
  summaryChip: {
    backgroundColor: '#FEE2E2',
  },
  summaryChipText: {
    color: '#DC2626',
    fontWeight: '700',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  backButton: {
    flex: 1,
    borderColor: '#0F172A',
    borderRadius: 14,
    borderWidth: 2,
  },
  backButtonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  button: {
    flex: 2,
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
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    padding: 16,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
  },
  footerIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  footerText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
    flex: 1,
  },
});

export default ServicesScreen;
