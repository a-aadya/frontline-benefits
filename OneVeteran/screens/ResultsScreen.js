import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Title, Text } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ResourceCard from '../components/ResourceCard';
import CrisisButton from '../components/CrisisButton';
import resourcesData from '../data/resources.json';

const ResultsScreen = ({ route, navigation }) => {
  const { selectedCategories, location, userName } = route.params || {};
  const [filteredResources, setFilteredResources] = useState([]);
  const [bookmarkedIds, setBookmarkedIds] = useState([]);

  useEffect(() => {
    loadBookmarks();
    filterResources();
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

  const filterResources = () => {
    let filtered = resourcesData;

    if (selectedCategories && selectedCategories.length > 0) {
      filtered = filtered.filter((resource) =>
        selectedCategories.includes(resource.category)
      );
    }

    if (location && location.trim() !== '') {
      filtered = filtered.filter((resource) => {
        const locationLower = location.toLowerCase();
        const resourceLocation = resource.location.toLowerCase();
        const resourceAddress = resource.address?.toLowerCase() || '';
        
        return (
          resourceLocation.includes(locationLower) ||
          resourceAddress.includes(locationLower) ||
          resourceLocation === 'national'
        );
      });
    }

    setFilteredResources(filtered);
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
      <View style={styles.header}>
        {userName && <Text style={styles.greeting}>Hello, {userName}!</Text>}
        <Title style={styles.title}>Available Resources</Title>
        <Text style={styles.subtitle}>
          Found {filteredResources.length} resource{filteredResources.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <FlatList
        data={filteredResources}
        renderItem={renderResource}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              No resources found matching your criteria.
            </Text>
            <Text style={styles.emptySubtext}>
              Try adjusting your search or location.
            </Text>
          </View>
        }
      />
      <CrisisButton />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#1E3A8A',
    padding: 16,
    paddingTop: 24,
  },
  greeting: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  listContent: {
    paddingVertical: 8,
    paddingBottom: 100,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
});

export default ResultsScreen;
