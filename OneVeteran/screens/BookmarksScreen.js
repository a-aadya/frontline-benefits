import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Title, Text } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import ResourceCard from '../components/ResourceCard';
import CrisisButton from '../components/CrisisButton';

const BookmarksScreen = () => {
  const [bookmarkedResources, setBookmarkedResources] = useState([]);

  useFocusEffect(
    React.useCallback(() => {
      loadBookmarks();
    }, [])
  );

  const loadBookmarks = async () => {
    try {
      const bookmarks = await AsyncStorage.getItem('bookmarks');
      if (bookmarks) {
        setBookmarkedResources(JSON.parse(bookmarks));
      } else {
        setBookmarkedResources([]);
      }
    } catch (error) {
      console.error('Error loading bookmarks:', error);
    }
  };

  const handleBookmark = async (resource) => {
    try {
      const filtered = bookmarkedResources.filter((item) => item.id !== resource.id);
      await AsyncStorage.setItem('bookmarks', JSON.stringify(filtered));
      setBookmarkedResources(filtered);
    } catch (error) {
      console.error('Error removing bookmark:', error);
    }
  };

  const renderResource = ({ item }) => (
    <ResourceCard resource={item} onBookmark={handleBookmark} isBookmarked={true} />
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Title style={styles.title}>Saved Resources</Title>
        <Text style={styles.subtitle}>
          {bookmarkedResources.length} saved resource{bookmarkedResources.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <FlatList
        data={bookmarkedResources}
        renderItem={renderResource}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No saved resources yet</Text>
            <Text style={styles.emptySubtext}>
              Tap the heart icon on any resource to save it here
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
    marginTop: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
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

export default BookmarksScreen;
