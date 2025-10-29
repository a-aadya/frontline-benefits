import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { Card, Title, Button, Surface, ActivityIndicator, Chip } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const ConnectScreen = () => {
  const { currentUser, apiUrl } = useAuth();
  const [activeTab, setActiveTab] = useState('friends'); // 'friends', 'requests', 'search'
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [currentUser, activeTab]);

  const loadData = async () => {
    if (!currentUser?.token) return;
    
    try {
      setLoading(true);
      
      if (activeTab === 'friends') {
        const response = await fetch(`${apiUrl}/api/connect/friends`, {
          headers: { 'Authorization': `Bearer ${currentUser.token}` }
        });
        const data = await response.json();
        if (response.ok) setFriends(data.friends || []);
      } else if (activeTab === 'requests') {
        const response = await fetch(`${apiUrl}/api/connect/requests/received`, {
          headers: { 'Authorization': `Bearer ${currentUser.token}` }
        });
        const data = await response.json();
        if (response.ok) setRequests(data.requests || []);
      }
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const searchUsers = async () => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/api/connect/search?q=${encodeURIComponent(searchQuery)}`, {
        headers: { 'Authorization': `Bearer ${currentUser.token}` }
      });
      const data = await response.json();
      if (response.ok) setSearchResults(data.users || []);
    } catch (error) {
      console.error('Search error:', error);
    }
  };

  const sendFriendRequest = async (receiverId) => {
    try {
      const response = await fetch(`${apiUrl}/api/connect/requests`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${currentUser.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ receiverId })
      });

      if (response.ok) {
        Alert.alert('Success', 'Friend request sent!');
      } else {
        const data = await response.json();
        Alert.alert('Error', data.error || 'Failed to send request');
      }
    } catch (error) {
      console.error('Send request error:', error);
      Alert.alert('Error', 'Failed to send friend request');
    }
  };

  const handleRequest = async (requestId, action) => {
    try {
      const response = await fetch(`${apiUrl}/api/connect/requests/${requestId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${currentUser.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action })
      });

      if (response.ok) {
        Alert.alert('Success', action === 'accept' ? 'Friend request accepted!' : 'Friend request rejected');
        loadData();
      } else {
        Alert.alert('Error', 'Failed to update request');
      }
    } catch (error) {
      console.error('Handle request error:', error);
      Alert.alert('Error', 'Failed to update friend request');
    }
  };

  const removeFriend = async (friendshipId) => {
    Alert.alert(
      'Remove Friend',
      'Are you sure you want to remove this friend?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`${apiUrl}/api/connect/friends/${friendshipId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${currentUser.token}` }
              });

              if (response.ok) {
                Alert.alert('Success', 'Friend removed');
                loadData();
              }
            } catch (error) {
              console.error('Remove friend error:', error);
              Alert.alert('Error', 'Failed to remove friend');
            }
          }
        }
      ]
    );
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if (!currentUser) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#001F3F', '#0F172A', '#450a0a', '#7f1d1d']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <Title style={styles.headerTitle}>Connect</Title>
          <Text style={styles.tagline}>Find and connect with others</Text>
        </LinearGradient>
        <View style={styles.loginPrompt}>
          <Ionicons name="lock-closed" size={60} color="#DC2626" />
          <Text style={styles.loginPromptText}>Please log in to connect with others</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#001F3F', '#0F172A', '#450a0a', '#7f1d1d']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Title style={styles.headerTitle}>Connect</Title>
        <Text style={styles.tagline}>Find and connect with others</Text>
      </LinearGradient>

      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'friends' && styles.activeTab]}
          onPress={() => setActiveTab('friends')}
        >
          <Text style={[styles.tabText, activeTab === 'friends' && styles.activeTabText]}>
            Friends ({friends.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'requests' && styles.activeTab]}
          onPress={() => setActiveTab('requests')}
        >
          <Text style={[styles.tabText, activeTab === 'requests' && styles.activeTabText]}>
            Requests ({requests.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'search' && styles.activeTab]}
          onPress={() => setActiveTab('search')}
        >
          <Text style={[styles.tabText, activeTab === 'search' && styles.activeTabText]}>
            Search
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {activeTab === 'search' && (
          <Surface style={styles.searchCard} elevation={2}>
            <View style={styles.searchContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search by username..."
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={searchUsers}
              />
              <TouchableOpacity onPress={searchUsers} style={styles.searchButton}>
                <Ionicons name="search" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            {searchResults.map((user) => (
              <Card key={user.id} style={styles.userCard}>
                <Card.Content>
                  <View style={styles.userRow}>
                    <View style={styles.userInfo}>
                      <Ionicons name="person-circle" size={40} color="#0F172A" />
                      <View style={styles.userDetails}>
                        <Text style={styles.username}>{user.username}</Text>
                        <Chip style={styles.roleChip} textStyle={styles.roleText}>{user.role}</Chip>
                      </View>
                    </View>
                    <Button 
                      mode="contained" 
                      onPress={() => sendFriendRequest(user.id)}
                      style={styles.addButton}
                      compact
                    >
                      Add
                    </Button>
                  </View>
                </Card.Content>
              </Card>
            ))}
          </Surface>
        )}

        {activeTab === 'requests' && (
          <>
            {loading ? (
              <ActivityIndicator size="large" color="#DC2626" style={styles.loader} />
            ) : requests.length === 0 ? (
              <Text style={styles.emptyText}>No pending requests</Text>
            ) : (
              requests.map((request) => (
                <Card key={request.id} style={styles.requestCard}>
                  <Card.Content>
                    <View style={styles.requestRow}>
                      <View style={styles.userInfo}>
                        <Ionicons name="person-circle" size={40} color="#0F172A" />
                        <Text style={styles.username}>{request.senderUsername}</Text>
                      </View>
                      <View style={styles.requestActions}>
                        <Button 
                          mode="contained" 
                          onPress={() => handleRequest(request.id, 'accept')}
                          style={styles.acceptButton}
                          compact
                        >
                          Accept
                        </Button>
                        <Button 
                          mode="outlined" 
                          onPress={() => handleRequest(request.id, 'reject')}
                          style={styles.rejectButton}
                          compact
                        >
                          Reject
                        </Button>
                      </View>
                    </View>
                  </Card.Content>
                </Card>
              ))
            )}
          </>
        )}

        {activeTab === 'friends' && (
          <>
            {loading ? (
              <ActivityIndicator size="large" color="#DC2626" style={styles.loader} />
            ) : friends.length === 0 ? (
              <Text style={styles.emptyText}>No friends yet. Search for users to connect!</Text>
            ) : (
              friends.map((friend) => (
                <Card key={friend.friendshipId} style={styles.friendCard}>
                  <Card.Content>
                    <View style={styles.friendRow}>
                      <View style={styles.userInfo}>
                        <Ionicons name="person-circle" size={40} color="#0F172A" />
                        <View style={styles.userDetails}>
                          <Text style={styles.username}>{friend.username}</Text>
                          <Chip style={styles.roleChip} textStyle={styles.roleText}>{friend.role}</Chip>
                        </View>
                      </View>
                      <TouchableOpacity onPress={() => removeFriend(friend.friendshipId)}>
                        <Ionicons name="person-remove-outline" size={24} color="#DC2626" />
                      </TouchableOpacity>
                    </View>
                  </Card.Content>
                </Card>
              ))
            )}
          </>
        )}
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 25,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  tagline: {
    fontSize: 14,
    color: '#E2E8F0',
    opacity: 0.9,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#DC2626',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  activeTabText: {
    color: '#DC2626',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  searchCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: '#0F172A',
    marginRight: 8,
  },
  searchButton: {
    backgroundColor: '#DC2626',
    padding: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
    borderRadius: 12,
  },
  requestCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
    borderRadius: 12,
  },
  friendCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
    borderRadius: 12,
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  requestRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  friendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userDetails: {
    marginLeft: 12,
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  roleChip: {
    marginTop: 4,
    height: 24,
    backgroundColor: '#F1F5F9',
  },
  roleText: {
    fontSize: 11,
    color: '#64748B',
  },
  addButton: {
    backgroundColor: '#DC2626',
  },
  requestActions: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptButton: {
    backgroundColor: '#10B981',
  },
  rejectButton: {
    borderColor: '#DC2626',
  },
  loader: {
    marginTop: 40,
  },
  emptyText: {
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 40,
  },
  loginPrompt: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loginPromptText: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 20,
  },
});

export default ConnectScreen;
