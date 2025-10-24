import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image } from 'react-native';
import { TextInput, Button, Checkbox, Title, Text, Surface, Card, ProgressBar, Chip, Menu } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import CrisisButton from '../components/CrisisButton';

const QuestionnaireScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [stateMenuVisible, setStateMenuVisible] = useState(false);
  const [selectedNeeds, setSelectedNeeds] = useState({
    healthcare: false,
    housing: false,
    job_training: false,
    education: false,
    mental_health: false,
    financial: false,
  });

  const usStates = [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware',
    'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky',
    'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi',
    'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico',
    'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania',
    'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont',
    'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'
  ];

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
      alert('Please select at least one area of need');
      return;
    }

    if (!selectedState) {
      alert('Please select your state');
      return;
    }

    navigation.navigate('Results', {
      selectedCategories: selected,
      location: selectedState,
      userName: name,
    });
  };

  const getProgress = () => {
    const selectedCount = Object.values(selectedNeeds).filter(Boolean).length;
    const hasState = selectedState !== '';
    const total = hasState ? selectedCount + 1 : selectedCount;
    return total / 7;
  };

  const selectedCount = Object.values(selectedNeeds).filter(Boolean).length;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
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
          
          <Title style={styles.headerTitle}>OneVeteran</Title>
          <Text style={styles.tagline}>Connecting Veterans to Resources Nationwide</Text>
          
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

          <Surface style={styles.progressCard} elevation={3}>
            <Text style={styles.progressLabel}>Setup Progress</Text>
            <ProgressBar 
              progress={getProgress()} 
              color="#DC2626" 
              style={styles.progressBar}
            />
            <Text style={styles.progressText}>
              {selectedCount > 0 ? `${selectedCount} service${selectedCount !== 1 ? 's' : ''} selected` : 'Get started below'}
              {selectedState && ` • ${selectedState}`}
            </Text>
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
                  left={<TextInput.Icon icon="account" />}
                  dense
                />

                <Menu
                  visible={stateMenuVisible}
                  onDismiss={() => setStateMenuVisible(false)}
                  anchor={
                    <TextInput
                      label="Select Your State *"
                      value={selectedState}
                      style={styles.input}
                      mode="outlined"
                      outlineColor="#E2E8F0"
                      activeOutlineColor="#0F172A"
                      left={<TextInput.Icon icon="map-marker" />}
                      right={<TextInput.Icon icon="chevron-down" />}
                      editable={false}
                      onPressIn={() => setStateMenuVisible(true)}
                    />
                  }
                  style={styles.stateMenu}
                >
                  <ScrollView style={styles.stateMenuScroll}>
                    {usStates.map((state) => (
                      <Menu.Item
                        key={state}
                        onPress={() => {
                          setSelectedState(state);
                          setStateMenuVisible(false);
                        }}
                        title={state}
                        titleStyle={state === selectedState ? styles.selectedStateText : styles.stateText}
                        style={state === selectedState ? styles.selectedStateItem : null}
                      />
                    ))}
                  </ScrollView>
                </Menu>
              </Card.Content>
            </Card>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionNumber}>2</Text>
              <Text style={styles.sectionTitle}>Select Services You Need</Text>
            </View>
            
            <Text style={styles.sectionSubtitle}>
              Choose all that apply - we'll find the best resources for you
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
                  elevation={selectedNeeds[category.key] ? 4 : 1}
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
                <Text style={styles.summaryLabel}>Ready to find resources?</Text>
                <Text style={styles.summaryText}>
                  {selectedCount} service{selectedCount !== 1 ? 's' : ''} selected
                  {selectedState && ` in ${selectedState}`}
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

          <Button
            mode="contained"
            onPress={handleFindResources}
            style={styles.button}
            contentStyle={styles.buttonContent}
            labelStyle={styles.buttonLabel}
            icon="magnify"
            elevation={4}
            disabled={selectedCount === 0 || !selectedState}
          >
            Find Resources in {selectedState || 'Your State'}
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
    backgroundColor: '#F8FAFC',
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
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  tagline: {
    fontSize: 15,
    color: '#F1F5F9',
    fontWeight: '500',
    marginBottom: 20,
  },
  statsRow: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 16,
    padding: 16,
    width: '100%',
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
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
    color: '#64748B',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E2E8F0',
  },
  progressCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 16,
    padding: 16,
    width: '100%',
    marginTop: 0,
  },
  progressLabel: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
  },
  progressText: {
    fontSize: 12,
    color: '#475569',
    marginTop: 8,
    textAlign: 'center',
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
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
    flex: 1,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 16,
    marginLeft: 44,
  },
  inputCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginLeft: 44,
  },
  input: {
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  stateMenu: {
    marginTop: 50,
    width: '90%',
    maxHeight: 400,
  },
  stateMenuScroll: {
    maxHeight: 350,
  },
  stateText: {
    fontSize: 15,
    color: '#334155',
  },
  selectedStateText: {
    fontSize: 15,
    color: '#DC2626',
    fontWeight: '700',
  },
  selectedStateItem: {
    backgroundColor: '#FEE2E2',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginLeft: 44,
  },
  categoryCard: {
    width: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  categoryCardSelected: {
    borderColor: '#DC2626',
    backgroundColor: '#FEF2F2',
  },
  categoryContent: {
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryIcon: {
    fontSize: 32,
  },
  categoryLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 4,
  },
  categoryLabelSelected: {
    color: '#DC2626',
  },
  categoryDescription: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 15,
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
    fontSize: 13,
    color: '#64748B',
  },
  summaryChip: {
    backgroundColor: '#FEE2E2',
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

export default QuestionnaireScreen;
