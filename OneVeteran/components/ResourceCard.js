import React, { useState } from 'react';
import { View, StyleSheet, Linking, Alert, Text, TouchableOpacity, Animated } from 'react-native';
import { Card, Title, Paragraph, Button, IconButton, Chip, Badge, Divider } from 'react-native-paper';

const ResourceCard = ({ resource, onBookmark, isBookmarked }) => {
  const [expanded, setExpanded] = useState(false);
  const [animation] = useState(new Animated.Value(0));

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

  const handleDirections = () => {
    if (resource.latitude && resource.longitude) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${resource.latitude},${resource.longitude}`;
      Linking.openURL(url).catch(() => {
        Alert.alert('Error', 'Cannot open maps');
      });
    } else if (resource.address) {
      const encodedAddress = encodeURIComponent(resource.address);
      const url = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
      Linking.openURL(url).catch(() => {
        Alert.alert('Error', 'Cannot open maps');
      });
    } else {
      Alert.alert('No Address', 'This resource does not have location information available.');
    }
  };

  const toggleExpand = () => {
    const toValue = expanded ? 0 : 1;
    Animated.spring(animation, {
      toValue,
      useNativeDriver: false,
      friction: 8,
    }).start();
    setExpanded(!expanded);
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

  const getCategoryColor = (category) => {
    const colors = {
      healthcare: '#FEE2E2',
      housing: '#DBEAFE',
      job_training: '#FEF3C7',
      education: '#E0E7FF',
      mental_health: '#FCE7F3',
      financial: '#D1FAE5',
    };
    return colors[category] || '#F3F4F6';
  };

  const getCategoryTextColor = (category) => {
    const colors = {
      healthcare: '#DC2626',
      housing: '#1E40AF',
      job_training: '#92400E',
      education: '#3730A3',
      mental_health: '#DC2626',
      financial: '#065F46',
    };
    return colors[category] || '#374151';
  };

  const getServiceHours = () => {
    if (resource.location === 'National' || resource.name.includes('Crisis Line')) {
      return '24/7';
    }
    return 'Mon-Fri 8AM-5PM';
  };

  const getStatus = () => {
    const hour = new Date().getHours();
    if (resource.location === 'National' || resource.name.includes('Crisis Line')) {
      return 'Open Now';
    }
    if (hour >= 8 && hour < 17) {
      return 'Open Now';
    }
    return 'Closed';
  };

  const isOpen = getStatus() === 'Open Now';

  const expandHeight = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 180],
  });

  return (
    <Card style={styles.card} elevation={4}>
      <View style={[styles.statusBar, { backgroundColor: isOpen ? '#10B981' : '#DC2626' }]} />
      <View style={styles.statusBadgeContainer}>
        <View style={[styles.statusBadge, { backgroundColor: isOpen ? '#10B981' : '#DC2626' }]}>
          <Text style={styles.statusText}>{getStatus()}</Text>
        </View>
      </View>
      
      <Card.Content>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <View style={styles.titleRow}>
              <Text style={styles.icon}>{getCategoryIcon(resource.category)}</Text>
              <Title style={styles.title} numberOfLines={2}>{resource.name}</Title>
            </View>
            <View style={styles.badges}>
              <Chip
                mode="flat"
                style={[styles.categoryChip, { backgroundColor: getCategoryColor(resource.category) }]}
                textStyle={[styles.categoryText, { color: getCategoryTextColor(resource.category) }]}
              >
                {resource.category.replace('_', ' ').toUpperCase()}
              </Chip>
              {resource.distance && resource.distance < 999999 && (
                <Chip
                  mode="flat"
                  style={styles.distanceChip}
                  textStyle={styles.distanceChipText}
                  icon="map-marker"
                >
                  {resource.distance} mi
                </Chip>
              )}
            </View>
          </View>
          <IconButton
            icon={isBookmarked ? 'heart' : 'heart-outline'}
            iconColor={isBookmarked ? '#DC2626' : '#999'}
            size={26}
            onPress={() => onBookmark(resource)}
            style={styles.bookmarkButton}
          />
        </View>
        
        <Paragraph style={styles.description}>{resource.description}</Paragraph>
        
        <View style={styles.infoGrid}>
          <View style={styles.infoItem}>
            <Text style={styles.infoIcon}>📍</Text>
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Location</Text>
              <Paragraph style={styles.infoValue}>{resource.location}</Paragraph>
            </View>
          </View>

          {resource.address && (
            <View style={styles.infoItem}>
              <Text style={styles.infoIcon}>🏢</Text>
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Address</Text>
                <Paragraph style={styles.infoValue}>{resource.address}</Paragraph>
              </View>
            </View>
          )}

          <View style={styles.infoItem}>
            <Text style={styles.infoIcon}>🕒</Text>
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Hours</Text>
              <Paragraph style={styles.infoValue}>{getServiceHours()}</Paragraph>
            </View>
          </View>
        </View>

        <Animated.View style={[styles.expandedContent, { height: expandHeight, overflow: 'hidden' }]}>
          <Divider style={styles.divider} />
          <View style={styles.additionalInfo}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Phone Number:</Text>
              <Text style={styles.detailValue}>{resource.phone || 'N/A'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Website:</Text>
              <Text style={styles.detailValue} numberOfLines={1}>
                {resource.website ? 'Available' : 'N/A'}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Service Type:</Text>
              <Text style={styles.detailValue}>
                {resource.location === 'National' ? 'National Hotline' : 'In-Person Service'}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Veterans Only:</Text>
              <Text style={styles.detailValue}>✅ Yes</Text>
            </View>
          </View>
        </Animated.View>

        <TouchableOpacity onPress={toggleExpand} style={styles.expandButton}>
          <Text style={styles.expandButtonText}>
            {expanded ? 'Show Less' : 'Show More Details'}
          </Text>
          <IconButton
            icon={expanded ? 'chevron-up' : 'chevron-down'}
            size={20}
            iconColor="#0F172A"
            style={styles.expandIcon}
          />
        </TouchableOpacity>
      </Card.Content>
      
      <Card.Actions style={styles.actions}>
        {resource.phone && (
          <Button
            mode="contained"
            onPress={handleCall}
            style={styles.callButton}
            labelStyle={styles.buttonLabel}
            icon="phone"
            elevation={2}
          >
            Call Now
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
            Visit Site
          </Button>
        )}
        {(resource.latitude || resource.address) && (
          <Button
            mode="text"
            onPress={handleDirections}
            style={styles.directionsButton}
            labelStyle={styles.directionsButtonLabel}
            icon="directions"
          >
            Directions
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
    borderRadius: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    overflow: 'hidden',
  },
  statusBar: {
    height: 4,
    width: '100%',
  },
  statusBadgeContainer: {
    position: 'absolute',
    top: 8,
    right: 12,
    zIndex: 10,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  statusText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    marginTop: 8,
  },
  titleContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  icon: {
    fontSize: 26,
    marginRight: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
    flex: 1,
    lineHeight: 24,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  categoryChip: {
    height: 26,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
  },
  distanceChip: {
    backgroundColor: '#F1F5F9',
    height: 26,
  },
  distanceChipText: {
    fontSize: 11,
    color: '#0F172A',
    fontWeight: '700',
  },
  bookmarkButton: {
    margin: 0,
  },
  description: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 16,
    lineHeight: 22,
  },
  infoGrid: {
    gap: 12,
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 10,
  },
  infoIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '500',
  },
  expandedContent: {
    overflow: 'hidden',
  },
  divider: {
    marginVertical: 12,
    backgroundColor: '#E2E8F0',
  },
  additionalInfo: {
    gap: 10,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  detailLabel: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 13,
    color: '#1E293B',
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
    marginLeft: 8,
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    paddingVertical: 6,
  },
  expandButtonText: {
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '600',
  },
  expandIcon: {
    margin: 0,
  },
  actions: {
    paddingHorizontal: 12,
    paddingBottom: 12,
    paddingTop: 0,
    gap: 8,
    flexWrap: 'wrap',
  },
  callButton: {
    backgroundColor: '#DC2626',
    borderRadius: 10,
    flex: 1,
  },
  websiteButton: {
    borderColor: '#0F172A',
    borderRadius: 10,
    borderWidth: 2,
    flex: 1,
  },
  directionsButton: {
    borderRadius: 10,
  },
  buttonLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  websiteButtonLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  directionsButtonLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
});

export default ResourceCard;
