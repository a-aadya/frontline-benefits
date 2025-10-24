import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { Title, Text, Searchbar, Chip, Card, Button, Surface, IconButton } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BenefitsScreen = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [benefits, setBenefits] = useState([]);
  const [bookmarkedIds, setBookmarkedIds] = useState([]);

  const categories = [
    { key: 'all', label: 'All Benefits', icon: '📋' },
    { key: 'retail', label: 'Retail', icon: '🛍️' },
    { key: 'entertainment', label: 'Entertainment', icon: '🎬' },
    { key: 'dining', label: 'Dining', icon: '🍽️' },
    { key: 'travel', label: 'Travel', icon: '✈️' },
    { key: 'tax', label: 'Tax Benefits', icon: '💰' },
    { key: 'education', label: 'Education', icon: '📚' },
  ];

  const allBenefits = [
    {
      id: '1',
      category: 'retail',
      title: 'Home Depot Military Discount',
      description: 'Year-round 10% discount on purchases',
      provider: 'Home Depot',
      discount: '10% off',
      location: 'National',
      website: 'https://www.homedepot.com/c/Military_Discount',
      requirements: 'Valid military ID or Veteran ID card',
    },
    {
      id: '2',
      category: 'retail',
      title: 'Lowe\'s Military Discount',
      description: 'Everyday discount for military members and veterans',
      provider: 'Lowe\'s',
      discount: '10% off',
      location: 'National',
      website: 'https://www.lowes.com/l/military-discount',
      requirements: 'Military ID required',
    },
    {
      id: '3',
      category: 'entertainment',
      title: 'AMC Theatres Veterans Discount',
      description: 'Discounted movie tickets every day',
      provider: 'AMC Theatres',
      discount: '$2-3 off tickets',
      location: 'National',
      website: 'https://www.amctheatres.com',
      requirements: 'Show veteran ID at box office',
    },
    {
      id: '4',
      category: 'entertainment',
      title: 'Regal Cinemas Military Discount',
      description: 'Special pricing for veterans and active duty',
      provider: 'Regal Cinemas',
      discount: 'Up to 30% off',
      location: 'National',
      website: 'https://www.regmovies.com',
      requirements: 'Valid military ID',
    },
    {
      id: '5',
      category: 'dining',
      title: 'Applebee\'s Veterans Discount',
      description: 'Free meal on Veterans Day, 10% off year-round',
      provider: 'Applebee\'s',
      discount: '10% off + free Veterans Day meal',
      location: 'National',
      website: 'https://www.applebees.com',
      requirements: 'Veteran or military ID',
    },
    {
      id: '6',
      category: 'dining',
      title: 'Chili\'s Military Discount',
      description: 'Discount for all veterans and active military',
      provider: 'Chili\'s',
      discount: '10% off',
      location: 'National',
      website: 'https://www.chilis.com',
      requirements: 'Show military ID',
    },
    {
      id: '7',
      category: 'travel',
      title: 'United Airlines Military Baggage',
      description: 'Free checked bags for military travelers',
      provider: 'United Airlines',
      discount: 'Free bags (up to 3)',
      location: 'National',
      website: 'https://www.united.com/military',
      requirements: 'Military ID or orders',
    },
    {
      id: '8',
      category: 'travel',
      title: 'Marriott Hotels Military Rate',
      description: 'Special government/military rates',
      provider: 'Marriott',
      discount: '10-20% off',
      location: 'National',
      website: 'https://www.marriott.com',
      requirements: 'Govt/Military ID',
    },
    {
      id: '9',
      category: 'tax',
      title: 'Property Tax Exemption - California',
      description: 'Veterans with disabilities may qualify for property tax exemptions',
      provider: 'California',
      discount: 'Up to $196,262 exemption',
      location: 'California',
      website: 'https://www.boe.ca.gov/proptaxes/vetexemption.htm',
      requirements: 'Disabled veteran status',
    },
    {
      id: '10',
      category: 'tax',
      title: 'Property Tax Exemption - Texas',
      description: 'Partial or total exemption based on disability rating',
      provider: 'Texas',
      discount: 'Varies by rating',
      location: 'Texas',
      website: 'https://comptroller.texas.gov/taxes/property-tax/exemptions/',
      requirements: '10%+ VA disability rating',
    },
    {
      id: '11',
      category: 'tax',
      title: 'Property Tax Exemption - Florida',
      description: 'Additional homestead exemption for disabled veterans',
      provider: 'Florida',
      discount: 'Up to $5,000 additional',
      location: 'Florida',
      website: 'https://floridarevenue.com/property/Pages/Exemptions.aspx',
      requirements: 'Combat-disabled veteran',
    },
    {
      id: '12',
      category: 'education',
      title: 'Columbia University Veterans Tuition',
      description: 'Full tuition coverage for qualifying veterans',
      provider: 'Columbia University',
      discount: 'Full tuition',
      location: 'New York',
      website: 'https://www.columbia.edu/veterans',
      requirements: 'Post-9/11 GI Bill eligibility',
    },
    {
      id: '13',
      category: 'education',
      title: 'University of Phoenix Military Discount',
      description: 'Reduced tuition for military and veterans',
      provider: 'University of Phoenix',
      discount: '25% off',
      location: 'National (Online)',
      website: 'https://www.phoenix.edu/tuition/military.html',
      requirements: 'Military/veteran status',
    },
  ];

  useEffect(() => {
    loadBookmarks();
    filterBenefits();
  }, [searchQuery, selectedCategory]);

  const loadBookmarks = async () => {
    try {
      const saved = await AsyncStorage.getItem('benefitBookmarks');
      if (saved) {
        setBookmarkedIds(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading bookmarks:', error);
    }
  };

  const filterBenefits = () => {
    let filtered = allBenefits;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(b => b.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(b =>
        b.title.toLowerCase().includes(query) ||
        b.description.toLowerCase().includes(query) ||
        b.provider.toLowerCase().includes(query)
      );
    }

    setBenefits(filtered);
  };

  const handleBookmark = async (benefitId) => {
    try {
      let newBookmarks;
      if (bookmarkedIds.includes(benefitId)) {
        newBookmarks = bookmarkedIds.filter(id => id !== benefitId);
      } else {
        newBookmarks = [...bookmarkedIds, benefitId];
      }
      await AsyncStorage.setItem('benefitBookmarks', JSON.stringify(newBookmarks));
      setBookmarkedIds(newBookmarks);
    } catch (error) {
      console.error('Error saving bookmark:', error);
    }
  };

  const getCategoryIcon = (category) => {
    const cat = categories.find(c => c.key === category);
    return cat ? cat.icon : '📌';
  };

  const renderBenefit = ({ item }) => (
    <Card style={styles.benefitCard} elevation={3}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.titleRow}>
            <Text style={styles.categoryIcon}>{getCategoryIcon(item.category)}</Text>
            <Title style={styles.benefitTitle} numberOfLines={2}>{item.title}</Title>
          </View>
          <IconButton
            icon={bookmarkedIds.includes(item.id) ? 'heart' : 'heart-outline'}
            iconColor={bookmarkedIds.includes(item.id) ? '#DC2626' : '#999'}
            size={24}
            onPress={() => handleBookmark(item.id)}
          />
        </View>

        <View style={styles.providerRow}>
          <Text style={styles.provider}>{item.provider}</Text>
          <Chip style={styles.discountChip} textStyle={styles.discountText}>
            {item.discount}
          </Chip>
        </View>

        <Text style={styles.description}>{item.description}</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>📍</Text>
          <Text style={styles.infoText}>{item.location}</Text>
        </View>

        <View style={styles.requirementsBox}>
          <Text style={styles.requirementsLabel}>Requirements:</Text>
          <Text style={styles.requirementsText}>{item.requirements}</Text>
        </View>
      </Card.Content>

      <Card.Actions style={styles.actions}>
        {item.website && (
          <Button
            mode="contained"
            onPress={() => Linking.openURL(item.website)}
            style={styles.websiteButton}
            labelStyle={styles.buttonLabel}
            icon="open-in-new"
          >
            Visit Website
          </Button>
        )}
      </Card.Actions>
    </Card>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#001F3F', '#0F172A', '#450a0a', '#7f1d1d']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Title style={styles.headerTitle}>Veteran Benefits</Title>
        <Text style={styles.tagline}>Exclusive discounts and perks for veterans</Text>

        <Surface style={styles.statsCard} elevation={3}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{benefits.length}</Text>
              <Text style={styles.statLabel}>Benefits</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{bookmarkedIds.length}</Text>
              <Text style={styles.statLabel}>Saved</Text>
            </View>
          </View>
        </Surface>

        <Searchbar
          placeholder="Search benefits..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
          iconColor="#0F172A"
          inputStyle={styles.searchInput}
          elevation={2}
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
            selected={selectedCategory === cat.key}
            onPress={() => setSelectedCategory(cat.key)}
            style={[
              styles.filterChip,
              selectedCategory === cat.key && styles.filterChipSelected
            ]}
            textStyle={[
              styles.filterChipText,
              selectedCategory === cat.key && styles.filterChipTextSelected
            ]}
            icon={() => <Text style={styles.chipIcon}>{cat.icon}</Text>}
          >
            {cat.label}
          </Chip>
        ))}
      </ScrollView>

      <FlatList
        data={benefits}
        renderItem={renderBenefit}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyText}>No benefits found</Text>
            <Text style={styles.emptySubtext}>Try adjusting your filters or search query</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    padding: 20,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  tagline: {
    fontSize: 15,
    color: '#E5E5E5',
    marginBottom: 18,
  },
  statsCard: {
    backgroundColor: 'rgba(26, 26, 26, 0.95)',
    borderRadius: 18,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#DC2626',
  },
  statLabel: {
    fontSize: 11,
    color: '#999',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#333',
  },
  searchBar: {
    marginBottom: 0,
    borderRadius: 12,
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  searchInput: {
    fontSize: 15,
    color: '#FFFFFF',
  },
  filterScroll: {
    maxHeight: 60,
    backgroundColor: '#0A0A0A',
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A',
  },
  filterContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    marginRight: 8,
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#333',
  },
  filterChipSelected: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  filterChipText: {
    fontSize: 13,
    color: '#999',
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
    paddingBottom: 80,
  },
  benefitCard: {
    marginHorizontal: 16,
    marginVertical: 8,
    backgroundColor: '#1A1A1A',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  benefitTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
  },
  providerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  provider: {
    fontSize: 14,
    color: '#DC2626',
    fontWeight: '600',
  },
  discountChip: {
    backgroundColor: '#2A0A0A',
  },
  discountText: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '700',
  },
  description: {
    fontSize: 14,
    color: '#CCC',
    marginBottom: 12,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  infoText: {
    fontSize: 13,
    color: '#999',
  },
  requirementsBox: {
    backgroundColor: '#0A0A0A',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#DC2626',
  },
  requirementsLabel: {
    fontSize: 11,
    color: '#999',
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  requirementsText: {
    fontSize: 13,
    color: '#CCC',
  },
  actions: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  websiteButton: {
    backgroundColor: '#DC2626',
    borderRadius: 10,
    flex: 1,
  },
  buttonLabel: {
    fontSize: 13,
    fontWeight: '700',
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
    color: '#CCC',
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

export default BenefitsScreen;
