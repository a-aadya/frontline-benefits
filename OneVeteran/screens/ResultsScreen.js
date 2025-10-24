import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { Title, Text, Chip } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import ResourceCard from '../components/ResourceCard';
import CrisisButton from '../components/CrisisButton';
import resourcesData from '../data/resources.json';
import { geocodeLocation, sortResourcesByDistance } from '../utils/geocoding';

const ResultsScreen = ({ route, navigation }) => {
  const { selectedCategories, location, userName } = route.params || {};
  const [filteredResources, setFilteredResources] = useState([]);
  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [userCoords, setUserCoords] = useState(null);

  useEffect(() => {
    loadBookmarks();
    filterAndSortResources();
  }, [selectedCategories, location]);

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
        colors={['#1E3A8A', '#2563EB']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        {userName && <Text style={styles.greeting}>Hello, {userName}! 👋</Text>}
        <Title style={styles.title}>Available Resources</Title>
        <View style={styles.statsRow}>
          <Chip
            icon="check-circle"
            style={styles.chip}
            textStyle={styles.chipText}
          >
            {filteredResources.length} found
          </Chip>
          {userCoords && (
            <Chip
              icon="map-marker"
              style={styles.chip}
              textStyle={styles.chipText}
            >
              Sorted by distance
            </Chip>
          )}
        </View>
      </LinearGradient>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E3A8A" />
          <Text style={styles.loadingText}>Finding resources near you...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredResources}
          renderItem={renderResource}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyText}>
                No resources found matching your criteria
              </Text>
              <Text style={styles.emptySubtext}>
                Try adjusting your search or location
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
    backgroundColor: '#F8F9FA',
  },
  header: {
    padding: 20,
    paddingTop: 28,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  greeting: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 4,
    opacity: 0.95,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  chipText: {
    color: '#FFFFFF',
    fontSize: 12,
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
