import React from 'react';
import { View, StyleSheet, Linking, Alert, Text } from 'react-native';
import { Card, Title, Paragraph, Button, IconButton, Chip } from 'react-native-paper';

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

  const getCategoryIcon = (category) => {
    const icons = {
      healthcare: '🏥',
      housing: '🏠',
      job_training: '💼',
      education: '🎓',
      mental_health: '🧠',
      financial: '💰',
    };
    return icons[category] || '📌';
  };

  return (
    <Card style={styles.card} elevation={3}>
      <Card.Content>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <View style={styles.titleRow}>
              <Text style={styles.icon}>{getCategoryIcon(resource.category)}</Text>
              <Title style={styles.title} numberOfLines={2}>{resource.name}</Title>
            </View>
            <Chip
              mode="flat"
              style={styles.categoryChip}
              textStyle={styles.categoryText}
            >
              {resource.category.replace('_', ' ').toUpperCase()}
            </Chip>
          </View>
          <IconButton
            icon={isBookmarked ? 'heart' : 'heart-outline'}
            iconColor={isBookmarked ? '#B91C1C' : '#999'}
            size={26}
            onPress={() => onBookmark(resource)}
            style={styles.bookmarkButton}
          />
        </View>
        
        <Paragraph style={styles.description}>{resource.description}</Paragraph>
        
        <View style={styles.infoRow}>
          <Text style={styles.locationIcon}>📍</Text>
          <Paragraph style={styles.location}>{resource.location}</Paragraph>
        </View>
        
        {resource.address && (
          <Paragraph style={styles.address}>🏢 {resource.address}</Paragraph>
        )}

        {resource.distance && resource.distance < 999999 && (
          <View style={styles.distanceBadge}>
            <Text style={styles.distanceText}>📏 {resource.distance} miles away</Text>
          </View>
        )}
      </Card.Content>
      
      <Card.Actions style={styles.actions}>
        {resource.phone && (
          <Button
            mode="contained"
            onPress={handleCall}
            style={styles.callButton}
            labelStyle={styles.buttonLabel}
            icon="phone"
          >
            Call
          </Button>
        )}
        {resource.website && (
          <Button
            mode="outlined"
            onPress={handleWebsite}
            style={styles.websiteButton}
            labelStyle={styles.websiteButtonLabel}
            icon="web"
          >
            Visit Website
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
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  icon: {
    fontSize: 24,
    marginRight: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E3A8A',
    flex: 1,
  },
  categoryChip: {
    alignSelf: 'flex-start',
    backgroundColor: '#FEE2E2',
    height: 24,
  },
  categoryText: {
    fontSize: 11,
    color: '#B91C1C',
    fontWeight: '700',
  },
  bookmarkButton: {
    margin: 0,
  },
  description: {
    fontSize: 14,
    color: '#444',
    marginBottom: 12,
    lineHeight: 21,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  locationIcon: {
    fontSize: 16,
    marginRight: 4,
  },
  location: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  address: {
    fontSize: 13,
    color: '#888',
    marginBottom: 8,
    lineHeight: 18,
  },
  distanceBadge: {
    backgroundColor: '#DBEAFE',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  distanceText: {
    fontSize: 13,
    color: '#1E40AF',
    fontWeight: '600',
  },
  actions: {
    paddingHorizontal: 12,
    paddingBottom: 12,
    paddingTop: 4,
  },
  callButton: {
    backgroundColor: '#1E3A8A',
    marginRight: 8,
    borderRadius: 8,
  },
  websiteButton: {
    borderColor: '#1E3A8A',
    borderRadius: 8,
  },
  buttonLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  websiteButtonLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E3A8A',
  },
});

export default ResourceCard;
