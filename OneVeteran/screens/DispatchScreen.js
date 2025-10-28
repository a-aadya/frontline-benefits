import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { Text, Card, Chip, Button } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

const DispatchScreen = ({ navigation, route }) => {
  const { currentUser, apiUrl } = useAuth();
  const [resources, setResources] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = ['all', 'Financial', 'MentalHealth', 'Medical', 'Training', 'Housing', 'Legal'];

  useEffect(() => {
    loadProfileAndResources();
  }, []);

  useEffect(() => {
    // Update category if passed via navigation params
    console.log('DispatchScreen route params:', route?.params);
    if (route?.params?.category) {
      console.log('Setting category to:', route.params.category);
      alert(`Category received: ${route.params.category}`);
      setSelectedCategory(route.params.category);
    } else {
      // Reset to 'all' if no category param
      setSelectedCategory('all');
    }
  }, [route?.params]);

  const loadProfileAndResources = async () => {
    try {
      setLoading(true);
      const token = currentUser?.token;

      // Load profile if user is logged in
      let userProfile = null;
      if (token) {
        try {
          const profileResponse = await fetch(`${apiUrl}/api/profile`, {
            headers: { 'Authorization': `Bearer ${token}` },
          });
          const profileData = await profileResponse.json();
          userProfile = profileData.profile;
          setProfile(userProfile);
        } catch (error) {
          console.log('No profile yet, showing all resources');
        }
      }

      // Build query parameters from profile for personalized resources
      const params = new URLSearchParams();
      
      // Only add filters if profile exists and has data
      if (userProfile) {
        if (userProfile.responderRoles && userProfile.responderRoles.length > 0) {
          userProfile.responderRoles.forEach(role => params.append('roles', role));
        }
        
        if (userProfile.responderState) {
          params.append('states', userProfile.responderState);
        }
        
        if (userProfile.hasFamilyEligibility === true) {
          params.append('familyEligible', 'true');
        }
        
        if (userProfile.branch) {
          params.append('veteranEligible', 'true');
        }
      }

      // Load resources with filters (or all resources if no filters)
      // Include auth header if available, but fetch resources regardless
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      const resourcesResponse = await fetch(`${apiUrl}/api/resources?${params.toString()}`, {
        headers,
      });
      const resourcesData = await resourcesResponse.json();
      console.log('Loaded resources:', resourcesData.resources?.length || 0);
      setResources(resourcesData.resources || []);

    } catch (error) {
      console.error('Error loading dispatch:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredResources = resources.filter(resource => {
    if (selectedCategory === 'all') return true;
    return resource.category === selectedCategory;
  });

  const handleStartRunCard = async (resourceId) => {
    try {
      const token = currentUser?.token;
      if (!token) {
        alert('Please sign in to create a run card');
        return;
      }

      // Default steps for a new run card
      const defaultSteps = [
        { id: 1, text: 'Review eligibility requirements', status: 'todo' },
        { id: 2, text: 'Gather required documents', status: 'todo' },
        { id: 3, text: 'Complete application', status: 'todo' },
        { id: 4, text: 'Submit application', status: 'todo' },
        { id: 5, text: 'Follow up on status', status: 'todo' },
      ];

      const response = await fetch(`${apiUrl}/api/runcards`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          resourceId,
          steps: defaultSteps,
        }),
      });

      if (response.ok) {
        alert('Run card created successfully!');
        navigation.navigate('RunCards');
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to create run card');
      }
    } catch (error) {
      console.error('Error creating run card:', error);
      alert('Failed to create run card');
    }
  };

  const renderResourceCard = ({ item }) => (
    <Card style={styles.resourceCard}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
          {item.deadline && (
            <View style={styles.urgencyBadge}>
              <Ionicons name="time-outline" size={14} color="#DC2626" />
              <Text style={styles.urgencyText}>{item.deadline}</Text>
            </View>
          )}
        </View>

        <Text style={styles.resourceTitle}>{item.title}</Text>
        <Text style={styles.resourceSummary}>{item.summary}</Text>

        {item.eligibleStates && (
          <View style={styles.eligibilityRow}>
            <Ionicons name="location-outline" size={16} color="#999999" />
            <Text style={styles.eligibilityText}>
              {item.eligibleStates.join(', ')}
            </Text>
          </View>
        )}

        <Button
          mode="contained"
          style={styles.startButton}
          buttonColor="#DC2626"
          onPress={() => handleStartRunCard(item.id)}
        >
          Start Run Card
        </Button>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#001F3F', '#7f1d1d']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Dispatch</Text>
            <Text style={styles.tagline}>Resources personalized for you</Text>
          </View>
          <Ionicons name="notifications-outline" size={28} color="#FFFFFF" />
        </View>
      </LinearGradient>

      <View style={styles.quickAccessRow}>
        <TouchableOpacity 
          style={styles.quickAccessCard}
          onPress={() => navigation.navigate('Beacon')}
        >
          <Ionicons name="shield-checkmark" size={24} color="#DC2626" />
          <Text style={styles.quickAccessText}>Beacon</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.quickAccessCard}
          onPress={() => navigation.navigate('Locker')}
        >
          <Ionicons name="lock-closed" size={24} color="#DC2626" />
          <Text style={styles.quickAccessText}>Locker</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.quickAccessCard}
          onPress={() => navigation.navigate('RunCards')}
        >
          <Ionicons name="list" size={24} color="#DC2626" />
          <Text style={styles.quickAccessText}>Run Cards</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.quickAccessCard}
          onPress={() => navigation.navigate('FamilyBase')}
        >
          <Ionicons name="people-circle" size={24} color="#DC2626" />
          <Text style={styles.quickAccessText}>Family</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
          {categories.map((cat) => (
            <Chip
              key={cat}
              selected={selectedCategory === cat}
              onPress={() => setSelectedCategory(cat)}
              style={[
                styles.filterChip,
                selectedCategory === cat && styles.filterChipSelected
              ]}
              textStyle={[
                styles.filterChipText,
                selectedCategory === cat && styles.filterChipTextSelected
              ]}
            >
              {cat}
            </Chip>
          ))}
        </ScrollView>
      </View>

      {profile && (
        <View style={styles.profileChips}>
          {profile.responderRoles && profile.responderRoles.length > 0 && (
            <Chip icon={() => <Ionicons name="pulse" size={14} color="#FFFFFF" />} style={styles.activeChip} textStyle={styles.activeChipText}>
              {profile.responderRoles[0]}
            </Chip>
          )}
          {profile.responderState && (
            <Chip icon={() => <Ionicons name="location" size={14} color="#FFFFFF" />} style={styles.activeChip} textStyle={styles.activeChipText}>
              {profile.responderState}
            </Chip>
          )}
          {profile.hasFamilyEligibility && (
            <Chip icon={() => <Ionicons name="people" size={14} color="#FFFFFF" />} style={styles.activeChip} textStyle={styles.activeChipText}>
              Family
            </Chip>
          )}
        </View>
      )}

      <FlatList
        data={filteredResources}
        renderItem={renderResourceCard}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={60} color="#666666" />
            <Text style={styles.emptyText}>No resources found</Text>
            <Text style={styles.emptySubtext}>Check back soon for new opportunities</Text>
          </View>
        )}
      />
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
    paddingBottom: 25,
    paddingHorizontal: 25,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  quickAccessRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 15,
    gap: 12,
  },
  quickAccessCard: {
    flex: 1,
    backgroundColor: '#0D0D0D',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1A1A1A',
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  quickAccessText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  filtersContainer: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A1A',
  },
  filtersScroll: {
    paddingHorizontal: 20,
  },
  filterChip: {
    marginRight: 10,
    backgroundColor: '#1A1A1A',
    borderColor: '#2A2A2A',
    borderWidth: 1,
  },
  filterChipSelected: {
    backgroundColor: '#DC2626',
  },
  filterChipText: {
    color: '#999999',
  },
  filterChipTextSelected: {
    color: '#FFFFFF',
  },
  profileChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    paddingVertical: 15,
    gap: 8,
  },
  activeChip: {
    backgroundColor: '#DC2626',
  },
  activeChipText: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  listContainer: {
    padding: 20,
  },
  resourceCard: {
    backgroundColor: '#0D0D0D',
    marginBottom: 15,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1A1A1A',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  categoryBadge: {
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  categoryText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '700',
  },
  urgencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  urgencyText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '600',
  },
  resourceTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  resourceSummary: {
    fontSize: 14,
    color: '#CCCCCC',
    lineHeight: 20,
    marginBottom: 12,
  },
  eligibilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    gap: 6,
  },
  eligibilityText: {
    color: '#999999',
    fontSize: 12,
  },
  startButton: {
    borderRadius: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#CCCCCC',
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666666',
    marginTop: 8,
  },
});

export default DispatchScreen;
