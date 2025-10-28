import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Linking, Alert } from 'react-native';
import { Text, Button, Card } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const BeaconScreen = () => {
  const [confirming, setConfirming] = useState(false);

  const crisisResources = [
    { label: 'National Suicide Prevention Lifeline', phone: '988', type: 'call' },
    { label: 'Crisis Text Line', phone: '741741', message: 'HELLO', type: 'text' },
    { label: 'Veterans Crisis Line', phone: '988', ext: '1', type: 'call' },
    { label: 'Firefighter Behavioral Health Alliance', phone: '1-888-731-3473', type: 'call' },
    { label: 'Safe Call Now (First Responders)', phone: '1-206-459-3020', type: 'call' },
  ];

  const handleContact = (resource) => {
    Alert.alert(
      'Confirm Contact',
      `Would you like to ${resource.type} ${resource.label}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes, Contact',
          onPress: () => {
            if (resource.type === 'call') {
              Linking.openURL(`tel:${resource.phone}`);
            } else if (resource.type === 'text') {
              Linking.openURL(`sms:${resource.phone}${resource.message ? `&body=${resource.message}` : ''}`);
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#001F3F', '#7f1d1d']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Ionicons name="shield-checkmark" size={50} color="#FFFFFF" style={styles.headerIcon} />
          <View>
            <Text style={styles.headerTitle}>Beacon</Text>
            <Text style={styles.tagline}>24/7 Crisis Support</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView}>
        <View style={styles.section}>
          <View style={styles.noticeCard}>
            <Ionicons name="heart" size={24} color="#DC2626" />
            <Text style={styles.noticeText}>
              You handle chaos. We handle the support. Help is always available.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Crisis Resources</Text>
          <Text style={styles.sectionSubtitle}>
            Tap to confirm and connect with peer support or crisis counseling
          </Text>

          {crisisResources.map((resource, index) => (
            <Card key={index} style={styles.resourceCard}>
              <Card.Content>
                <View style={styles.resourceHeader}>
                  <View style={styles.resourceInfo}>
                    <Text style={styles.resourceLabel}>{resource.label}</Text>
                    <Text style={styles.resourceNumber}>{resource.phone}</Text>
                    {resource.ext && <Text style={styles.resourceExt}>Press {resource.ext}</Text>}
                  </View>
                  <Ionicons
                    name={resource.type === 'call' ? 'call' : 'chatbubble-ellipses'}
                    size={24}
                    color="#DC2626"
                  />
                </View>

                <Button
                  mode="contained"
                  onPress={() => handleContact(resource)}
                  style={styles.contactButton}
                  buttonColor="#DC2626"
                  icon={resource.type === 'call' ? 'phone' : 'message'}
                >
                  {resource.type === 'call' ? 'Call Now' : 'Text Now'}
                </Button>
              </Card.Content>
            </Card>
          ))}

          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={20} color="#999999" />
            <Text style={styles.infoText}>
              All contacts are confidential. You can skip for now or use the password fallback.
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
  noticeCard: {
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
  noticeText: {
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
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#999999',
    marginBottom: 20,
  },
  resourceCard: {
    backgroundColor: '#0D0D0D',
    marginBottom: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1A1A1A',
  },
  resourceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  resourceInfo: {
    flex: 1,
  },
  resourceLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  resourceNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#DC2626',
    marginBottom: 2,
  },
  resourceExt: {
    fontSize: 12,
    color: '#999999',
  },
  contactButton: {
    borderRadius: 12,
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

export default BeaconScreen;
