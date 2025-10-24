import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator, ScrollView, Animated, TouchableOpacity } from 'react-native';
import { Title, Text, Chip, Searchbar, SegmentedButtons, Surface, Divider } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import ResourceCard from '../components/ResourceCard';
import CrisisButton from '../components/CrisisButton';
import resourcesData from '../data/resources.json';
import { geocodeLocation, sortResourcesByDistance } from '../utils/geocoding';

const ResultsScreen = ({ route, navigation }) => {
  const { selectedCategories, location, userName } = route.params || {};
  const [filteredResources, setFilteredResources] = useState([]);
  const [displayedResources, setDisplayedResources] = useState([]);
  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [userCoords, setUserCoords] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('all');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [nearestResource, setNearestResource] = useState(null);

  const categories = [
    { key: 'all', label: 'All', icon: '📋' },
    { key: 'healthcare', label: 'Healthcare', icon: '🏥' },
    { key: 'housing', label: 'Housing', icon: '🏠' },
    { key: 'job_training', label: 'Employment', icon: '💼' },
    { key: 'education', label: 'Education', icon: '🎓' },
    { key: 'mental_health', label: 'Mental Health', icon: '🧠' },
    { key: 'financial', label: 'Financial', icon: '💰' },
  ];

  useEffect(() => {
    loadBookmarks();
    filterAndSortResources();
  }, [selectedCategories, location]);

  useEffect(() => {
    applySearchAndFilter();
  }, [searchQuery, selectedFilter, viewMode, filteredResources]);

  const loadBookmarks = async () => {
    try {
      const bookmarks = await AsyncStorage.getItem('bookmarks');
      if (bookmarks) {
        const parsed = JSON.parse(bookmarks);
        setBookmarkedIds(parsed.map((item) => item.id));
      }
    } catch (error) {
      console.error('Error loading bookmarks:', error);
    }
  };

  const filterAndSortResources = async () => {
    setIsLoading(true);
    let filtered = resourcesData;

    if (selectedCategories && selectedCategories.length > 0) {
      filtered = filtered.filter((resource) =>
        selectedCategories.includes(resource.category)
      );
    }

    if (location && location.trim() !== '') {
      const coords = await geocodeLocation(location.trim());
      
      if (coords) {
        setUserCoords(coords);
        const sortedResources = sortResourcesByDistance(filtered, coords);
        
        const locationFiltered = sortedResources.filter((resource) => {
          const locationLower = location.toLowerCase();
          const resourceLocation = resource.location.toLowerCase();
          const resourceAddress = resource.address?.toLowerCase() || '';
          
          return (
            resourceLocation.includes(locationLower) ||
            resourceAddress.includes(locationLower) ||
            resourceLocation === 'national' ||
            (resource.distance && resource.distance < 100)
          );
        });
        
        setFilteredResources(locationFiltered);
        if (locationFiltered.length > 0 && locationFiltered[0].distance < 999999) {
          setNearestResource(locationFiltered[0]);
        }
      } else {
        const locationFiltered = filtered.filter((resource) => {
          const locationLower = location.toLowerCase();
          const resourceLocation = resource.location.toLowerCase();
          const resourceAddress = resource.address?.toLowerCase() || '';
          
          return (
            resourceLocation.includes(locationLower) ||
            resourceAddress.includes(locationLower) ||
            resourceLocation === 'national'
          );
        });
        setFilteredResources(locationFiltered);
      }
    } else {
      setFilteredResources(filtered);
    }

    setIsLoading(false);
  };

  const applySearchAndFilter = () => {
    let results = [...filteredResources];

    if (selectedFilter !== 'all') {
      results = results.filter(r => r.category === selectedFilter);
    }

    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      results = results.filter(resource => 
        resource.name.toLowerCase().includes(query) ||
        resource.description.toLowerCase().includes(query) ||
        resource.location.toLowerCase().includes(query)
      );
    }

    if (viewMode === 'nearby') {
      results = results.filter(r => r.distance && r.distance < 50);
    } else if (viewMode === 'bookmarked') {
      results = results.filter(r => bookmarkedIds.includes(r.id));
    }

    setDisplayedResources(results);
  };

  const handleBookmark = async (resource) => {
    try {
      const bookmarks = await AsyncStorage.getItem('bookmarks');
      let bookmarksArray = bookmarks ? JSON.parse(bookmarks) : [];

      const isBookmarked = bookmarksArray.some((item) => item.id === resource.id);

      if (isBookmarked) {
        bookmarksArray = bookmarksArray.filter((item) => item.id !== resource.id);
      } else {
        bookmarksArray.push(resource);
      }

      await AsyncStorage.setItem('bookmarks', JSON.stringify(bookmarksArray));
      setBookmarkedIds(bookmarksArray.map((item) => item.id));
    } catch (error) {
      console.error('Error saving bookmark:', error);
    }
  };

  const getCategoryCount = (category) => {
    if (category === 'all') return filteredResources.length;
    return filteredResources.filter(r => r.category === category).length;
  };

  const renderResource = ({ item }) => (
    <ResourceCard
      resource={item}
      onBookmark={handleBookmark}
      isBookmarked={bookmarkedIds.includes(item.id)}
    />
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1E3A8A', '#2563EB', '#3B82F6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        {userName && <Text style={styles.greeting}>Hello, {userName}! 👋</Text>}
        <Title style={styles.title}>Resources Dashboard</Title>

        <Surface style={styles.statsCard} elevation={2}>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{filteredResources.length}</Text>
              <Text style={styles.statLabel}>Resources</Text>
            </View>
            <Divider style={styles.verticalDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{bookmarkedIds.length}</Text>
              <Text style={styles.statLabel}>Saved</Text>
            </View>
            <Divider style={styles.verticalDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {nearestResource ? `${nearestResource.distance}mi` : 'N/A'}
              </Text>
              <Text style={styles.statLabel}>Nearest</Text>
            </View>
          </View>
        </Surface>

        <Searchbar
          placeholder="Search resources..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
          iconColor="#1E3A8A"
          inputStyle={styles.searchInput}
          elevation={2}
        />

        <SegmentedButtons
          value={viewMode}
          onValueChange={setViewMode}
          buttons={[
            { value: 'all', label: 'All', icon: 'view-grid' },
            { value: 'nearby', label: 'Nearby', icon: 'map-marker' },
            { value: 'bookmarked', label: 'Saved', icon: 'heart' },
          ]}
          style={styles.segmentedButtons}
          theme={{ colors: { secondaryContainer: '#FFFFFF' } }}
        />
      </LinearGradient>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        {categories.map((cat) => (
          <Chip
            key={cat.key}
            selected={selectedFilter === cat.key}
            onPress={() => setSelectedFilter(cat.key)}
            style={[
              styles.filterChip,
              selectedFilter === cat.key && styles.filterChipSelected
            ]}
            textStyle={[
              styles.filterChipText,
              selectedFilter === cat.key && styles.filterChipTextSelected
            ]}
            icon={() => <Text style={styles.chipIcon}>{cat.icon}</Text>}
          >
            {cat.label} ({getCategoryCount(cat.key)})
          </Chip>
        ))}
      </ScrollView>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E3A8A" />
          <Text style={styles.loadingText}>Finding resources near you...</Text>
        </View>
      ) : (
        <FlatList
          data={displayedResources}
          renderItem={renderResource}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyText}>
                No resources found
              </Text>
              <Text style={styles.emptySubtext}>
                Try adjusting your filters or search query
              </Text>
            </View>
          }
        />
      )}
      <CrisisButton />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  header: {
    padding: 20,
    paddingTop: 28,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  greeting: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 4,
    opacity: 0.95,
    fontWeight: '500',
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  statsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E3A8A',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  verticalDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E2E8F0',
  },
  searchBar: {
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  searchInput: {
    fontSize: 15,
  },
  segmentedButtons: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  filterScroll: {
    maxHeight: 60,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  filterContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    marginRight: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterChipSelected: {
    backgroundColor: '#1E3A8A',
    borderColor: '#1E3A8A',
  },
  filterChipText: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '600',
  },
  filterChipTextSelected: {
    color: '#FFFFFF',
  },
  chipIcon: {
    fontSize: 16,
    marginRight: 4,
  },
  listContent: {
    paddingVertical: 12,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    marginTop: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
});

export default ResultsScreen;
