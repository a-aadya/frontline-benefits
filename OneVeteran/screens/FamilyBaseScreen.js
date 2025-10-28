import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Button } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const FamilyBaseScreen = ({ navigation }) => {
  const familyResources = [
    {
      title: 'Education Scholarships',
      description: 'Scholarships for spouses and children of veterans and first responders',
      icon: 'school',
      color: '#3B82F6',
      category: 'Financial',
    },
    {
      title: 'LODD Support',
      description: 'Line of duty death benefits and survivor assistance programs',
      icon: 'heart',
      color: '#EF4444',
      category: 'FamilySupport',
    },
    {
      title: 'Childcare Assistance',
      description: 'Subsidized childcare and after-school programs for first responder families',
      icon: 'people',
      color: '#10B981',
      category: 'FamilySupport',
    },
    {
      title: 'Family Counseling',
      description: 'Mental health support for families dealing with trauma and stress',
      icon: 'chatbubbles',
      color: '#8B5CF6',
      category: 'MentalHealth',
    },
    {
      title: 'Emergency Financial Aid',
      description: 'Rapid assistance for families facing hardship after injury or disaster',
      icon: 'cash',
      color: '#F59E0B',
      category: 'Financial',
    },
    {
      title: 'Housing Assistance',
      description: 'Special programs for veterans and first responder families',
      icon: 'home',
      color: '#06B6D4',
      category: 'Housing',
    },
  ];

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#001F3F', '#7f1d1d']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Ionicons name="people-circle" size={50} color="#FFFFFF" style={styles.headerIcon} />
          <View>
            <Text style={styles.headerTitle}>Family Base</Text>
            <Text style={styles.tagline}>Resources for families</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView}>
        <View style={styles.section}>
          <View style={styles.introCard}>
            <Ionicons name="heart-circle" size={32} color="#DC2626" />
            <Text style={styles.introText}>
              Supporting those who support you. Access benefits for spouses, children, and dependents.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Family Resources</Text>

          {familyResources.map((resource, index) => {
            const categoryToPass = resource.category;
            return (
              <Card key={index} style={styles.resourceCard}>
                <Card.Content>
                  <View style={styles.cardContent}>
                    <View style={[styles.iconCircle, { backgroundColor: resource.color + '20' }]}>
                      <Ionicons name={resource.icon} size={28} color={resource.color} />
                    </View>
                    <View style={styles.textContent}>
                      <Text style={styles.resourceTitle}>{resource.title}</Text>
                      <Text style={styles.resourceDescription}>{resource.description}</Text>
                    </View>
                  </View>
                  <Button
                    mode="contained"
                    onPress={() => {
                      console.log(`Clicked: ${resource.title}, Category: ${categoryToPass}`);
                      navigation.navigate('DispatchMain', { category: categoryToPass });
                    }}
                    style={styles.learnMoreButton}
                    buttonColor={resource.color}
                    compact
                  >
                    View Resources
                  </Button>
                </Card.Content>
              </Card>
            );
          })}

          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={20} color="#999999" />
            <Text style={styles.infoText}>
              Family eligibility can be enabled in your Profile settings to see personalized resources.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    paddingTop: 30,
    paddingBottom: 30,
    paddingHorizontal: 25,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  tagline: {
    fontSize: 14,
    color: '#E5E5E5',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    padding: 20,
  },
  introCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D0D0D',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DC2626',
    marginBottom: 25,
    gap: 15,
  },
  introText: {
    flex: 1,
    fontSize: 15,
    color: '#FFFFFF',
    fontWeight: '600',
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  resourceCard: {
    backgroundColor: '#0D0D0D',
    marginBottom: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1A1A1A',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  textContent: {
    flex: 1,
  },
  resourceTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  resourceDescription: {
    fontSize: 14,
    color: '#CCCCCC',
    lineHeight: 20,
  },
  learnMoreButton: {
    marginTop: 12,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#0D0D0D',
    padding: 15,
    borderRadius: 12,
    marginTop: 10,
    gap: 10,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#999999',
    lineHeight: 18,
  },
});

export default FamilyBaseScreen;
