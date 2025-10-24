import React from 'react';
import { View, StyleSheet, Linking, Alert } from 'react-native';
import { Card, Title, Paragraph, Button, IconButton } from 'react-native-paper';

const ResourceCard = ({ resource, onBookmark, isBookmarked }) => {
  const handleCall = () => {
    if (resource.phone) {
      Linking.openURL(`tel:${resource.phone}`);
    }
  };

  const handleWebsite = () => {
    if (resource.website) {
      Linking.openURL(resource.website).catch(() => {
        Alert.alert('Error', 'Cannot open website');
      });
    }
  };

  return (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Title style={styles.title}>{resource.name}</Title>
            <Paragraph style={styles.category}>
              {resource.category.replace('_', ' ').toUpperCase()}
            </Paragraph>
          </View>
          <IconButton
            icon={isBookmarked ? 'heart' : 'heart-outline'}
            iconColor={isBookmarked ? '#B91C1C' : '#666'}
            size={24}
            onPress={() => onBookmark(resource)}
          />
        </View>
        
        <Paragraph style={styles.description}>{resource.description}</Paragraph>
        
        <Paragraph style={styles.location}>
          📍 {resource.location}
        </Paragraph>
        
        {resource.address && (
          <Paragraph style={styles.address}>{resource.address}</Paragraph>
        )}
      </Card.Content>
      
      <Card.Actions style={styles.actions}>
        {resource.phone && (
          <Button
            mode="contained"
            onPress={handleCall}
            style={styles.callButton}
            labelStyle={styles.buttonLabel}
          >
            Call
          </Button>
        )}
        {resource.website && (
          <Button
            mode="outlined"
            onPress={handleWebsite}
            style={styles.websiteButton}
            labelStyle={styles.buttonLabel}
          >
            Website
          </Button>
        )}
      </Card.Actions>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 8,
    elevation: 4,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E3A8A',
    marginBottom: 4,
  },
  category: {
    fontSize: 12,
    color: '#B91C1C',
    fontWeight: '600',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    lineHeight: 20,
  },
  location: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  address: {
    fontSize: 12,
    color: '#888',
    marginBottom: 8,
  },
  actions: {
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  callButton: {
    backgroundColor: '#1E3A8A',
    marginRight: 8,
  },
  websiteButton: {
    borderColor: '#1E3A8A',
  },
  buttonLabel: {
    fontSize: 14,
  },
});

export default ResourceCard;
