import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, Linking } from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import { Card, Title, Paragraph, Button, Text } from 'react-native-paper';
import * as Location from 'expo-location';
import CrisisButton from '../components/CrisisButton';
import resourcesData from '../data/resources.json';

const MapScreen = () => {
  const [region, setRegion] = useState({
    latitude: 39.8283,
    longitude: -98.5795,
    latitudeDelta: 30,
    longitudeDelta: 30,
  });
  const [userLocation, setUserLocation] = useState(null);
  const [selectedMarker, setSelectedMarker] = useState(null);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to show your position');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const userRegion = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 5,
        longitudeDelta: 5,
      };
      setRegion(userRegion);
      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const facilitiesWithCoordinates = resourcesData.filter(
    (resource) => resource.latitude && resource.longitude
  );

  const handleCall = (phone) => {
    if (phone) {
      Linking.openURL(`tel:${phone}`);
    }
  };

  const handleDirections = (latitude, longitude, name) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Cannot open directions');
    });
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={region}
        onRegionChangeComplete={setRegion}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {facilitiesWithCoordinates.map((facility) => (
          <Marker
            key={facility.id}
            coordinate={{
              latitude: facility.latitude,
              longitude: facility.longitude,
            }}
            title={facility.name}
            description={facility.description}
            pinColor="#1E3A8A"
            onPress={() => setSelectedMarker(facility)}
          />
        ))}
      </MapView>

      {selectedMarker && (
        <View style={styles.infoCard}>
          <Card>
            <Card.Content>
              <Title style={styles.cardTitle}>{selectedMarker.name}</Title>
              <Paragraph style={styles.category}>
                {selectedMarker.category.replace('_', ' ').toUpperCase()}
              </Paragraph>
              <Paragraph style={styles.description}>{selectedMarker.description}</Paragraph>
              {selectedMarker.address && (
                <Paragraph style={styles.address}>📍 {selectedMarker.address}</Paragraph>
              )}
            </Card.Content>
            <Card.Actions>
              <Button
                mode="contained"
                onPress={() => handleCall(selectedMarker.phone)}
                style={styles.callButton}
              >
                Call
              </Button>
              <Button
                mode="outlined"
                onPress={() =>
                  handleDirections(
                    selectedMarker.latitude,
                    selectedMarker.longitude,
                    selectedMarker.name
                  )
                }
                style={styles.directionsButton}
              >
                Directions
              </Button>
            </Card.Actions>
          </Card>
        </View>
      )}

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          📍 Showing {facilitiesWithCoordinates.length} VA facilities and veteran centers
        </Text>
      </View>

      <CrisisButton />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  infoCard: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    right: 16,
    elevation: 5,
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
  },
  callButton: {
    backgroundColor: '#1E3A8A',
    marginRight: 8,
  },
  directionsButton: {
    borderColor: '#1E3A8A',
  },
  infoBox: {
    position: 'absolute',
    top: 10,
    left: 16,
    right: 16,
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    elevation: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#1E3A8A',
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default MapScreen;
