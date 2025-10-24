import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Title, Paragraph, Text, Button } from 'react-native-paper';
import CrisisButton from '../components/CrisisButton';
import resourcesData from '../data/resources.json';

const MapScreen = () => {
  const facilitiesWithCoordinates = resourcesData.filter(
    (resource) => resource.latitude && resource.longitude
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Title style={styles.title}>VA Facilities & Veteran Centers</Title>
        <Text style={styles.subtitle}>
          {facilitiesWithCoordinates.length} locations across the United States
        </Text>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          📱 For interactive map features, please use the mobile app on iOS or Android.
        </Text>
        <Text style={styles.infoSubtext}>
          Below is a list of all VA facilities and veteran support centers.
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {facilitiesWithCoordinates.map((facility) => (
          <Card key={facility.id} style={styles.card}>
            <Card.Content>
              <Title style={styles.cardTitle}>{facility.name}</Title>
              <Paragraph style={styles.category}>
                {facility.category.replace('_', ' ').toUpperCase()}
              </Paragraph>
              <Paragraph style={styles.description}>{facility.description}</Paragraph>
              {facility.address && (
                <Paragraph style={styles.address}>📍 {facility.address}</Paragraph>
              )}
              <Paragraph style={styles.location}>
                {facility.location}
              </Paragraph>
            </Card.Content>
            <Card.Actions>
              {facility.phone && (
                <Button
                  mode="contained"
                  onPress={() => window.open(`tel:${facility.phone}`, '_self')}
                  style={styles.callButton}
                >
                  Call
                </Button>
              )}
              {facility.latitude && facility.longitude && (
                <Button
                  mode="outlined"
                  onPress={() => {
                    const url = `https://www.google.com/maps/dir/?api=1&destination=${facility.latitude},${facility.longitude}`;
                    window.open(url, '_blank');
                  }}
                  style={styles.directionsButton}
                >
                  Directions
                </Button>
              )}
            </Card.Actions>
          </Card>
        ))}
      </ScrollView>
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
  infoBox: {
    backgroundColor: '#FFF3CD',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#FFE69C',
  },
  infoText: {
    fontSize: 14,
    color: '#856404',
    fontWeight: '600',
    marginBottom: 4,
  },
  infoSubtext: {
    fontSize: 12,
    color: '#856404',
  },
  scrollContent: {
    paddingVertical: 8,
    paddingBottom: 100,
  },
  card: {
    marginHorizontal: 16,
    marginVertical: 8,
    elevation: 4,
    backgroundColor: '#FFFFFF',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E3A8A',
  },
  category: {
    fontSize: 12,
    color: '#B91C1C',
    fontWeight: '600',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    marginBottom: 8,
  },
  address: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  location: {
    fontSize: 12,
    color: '#888',
  },
  callButton: {
    backgroundColor: '#1E3A8A',
    marginRight: 8,
  },
  directionsButton: {
    borderColor: '#1E3A8A',
  },
});

export default MapScreen;
