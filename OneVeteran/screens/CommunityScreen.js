import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Title, Text, TextInput, Button, Card, Avatar, IconButton, Surface, Chip } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';

const CommunityScreen = () => {
  const { currentUser, apiUrl } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [likedMessages, setLikedMessages] = useState([]);
  const [replies, setReplies] = useState({});
  const [replyText, setReplyText] = useState({});
  const [showReplyForm, setShowReplyForm] = useState({});
  const [loadingReplies, setLoadingReplies] = useState({});

  // Sample community posts for MVP (in production, these would come from backend)
  const sampleMessages = [
    {
      id: '1',
      username: 'MarineVet82',
      message: 'Just wanted to share that I finally got my disability claim approved after 8 months. Don\'t give up if you\'re waiting!',
      timestamp: '2 hours ago',
      likes: 45,
    },
    {
      id: '2',
      username: 'ArmyStrong',
      message: 'Does anyone know about good job training programs in Texas? Looking to transition into tech.',
      timestamp: '4 hours ago',
      likes: 12,
    },
    {
      id: '3',
      username: 'NavyChief',
      message: 'The Home Depot military discount saved me hundreds on my home renovation. Highly recommend checking out the benefits section!',
      timestamp: '6 hours ago',
      likes: 28,
    },
    {
      id: '4',
      username: 'AirForceVet',
      message: 'Just enrolled in college using my GI Bill benefits. The process was easier than I thought. Happy to answer questions!',
      timestamp: '8 hours ago',
      likes: 34,
    },
    {
      id: '5',
      username: 'GuardReserve',
      message: 'Looking for recommendations for VA hospitals in California. Moving to San Diego area next month.',
      timestamp: '10 hours ago',
      likes: 19,
    },
    {
      id: '6',
      username: 'VeteranDad',
      message: 'Thank you all for the support and advice over the years. This community has been invaluable during my transition.',
      timestamp: '12 hours ago',
      likes: 67,
    },
  ];

  useEffect(() => {
    loadMessages();
    loadLikes();
  }, []);

  const loadMessages = async () => {
    try {
      const savedMessages = await AsyncStorage.getItem('communityMessages');
      const userMessages = savedMessages ? JSON.parse(savedMessages) : [];
      
      // Combine user messages with sample messages
      setMessages([...userMessages, ...sampleMessages]);
    } catch (error) {
      console.error('Error loading messages:', error);
      setMessages(sampleMessages);
    }
  };

  const loadLikes = async () => {
    try {
      const likes = await AsyncStorage.getItem('messageLikes');
      if (likes) {
        setLikedMessages(JSON.parse(likes));
      }
    } catch (error) {
      console.error('Error loading likes:', error);
    }
  };

  const handlePostMessage = async () => {
    if (!newMessage.trim()) {
      return;
    }

    if (!currentUser) {
      alert('Please log in to post messages');
      return;
    }

    const message = {
      id: Date.now().toString(),
      username: currentUser.username,
      message: newMessage.trim(),
      timestamp: 'Just now',
      likes: 0,
      isUserPost: true,
    };

    try {
      const savedMessages = await AsyncStorage.getItem('communityMessages');
      const userMessages = savedMessages ? JSON.parse(savedMessages) : [];
      userMessages.unshift(message);
      await AsyncStorage.setItem('communityMessages', JSON.stringify(userMessages));
      
      setMessages([message, ...messages]);
      setNewMessage('');
    } catch (error) {
      console.error('Error posting message:', error);
      alert('Failed to post message');
    }
  };

  const handleLike = async (messageId) => {
    try {
      let newLikes;
      if (likedMessages.includes(messageId)) {
        newLikes = likedMessages.filter(id => id !== messageId);
      } else {
        newLikes = [...likedMessages, messageId];
      }
      await AsyncStorage.setItem('messageLikes', JSON.stringify(newLikes));
      setLikedMessages(newLikes);
    } catch (error) {
      console.error('Error liking message:', error);
    }
  };

  const getInitials = (username) => {
    return username.substring(0, 2).toUpperCase();
  };

  const fetchReplies = async (postId) => {
    try {
      setLoadingReplies(prev => ({ ...prev, [postId]: true }));
      const response = await fetch(`${apiUrl}/api/posts/${postId}/replies`);
      const data = await response.json();
      setReplies(prev => ({ ...prev, [postId]: data.replies || [] }));
    } catch (error) {
      console.error('Error fetching replies:', error);
    } finally {
      setLoadingReplies(prev => ({ ...prev, [postId]: false }));
    }
  };

  const handleReply = async (postId) => {
    const content = replyText[postId];
    if (!content || !content.trim()) {
      return;
    }

    if (!currentUser || !currentUser.token) {
      alert('Please log in to reply');
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/api/posts/${postId}/replies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentUser.token}`,
        },
        body: JSON.stringify({ content: content.trim() }),
      });

      if (response.ok) {
        const data = await response.json();
        setReplies(prev => ({
          ...prev,
          [postId]: [...(prev[postId] || []), data.reply]
        }));
        setReplyText(prev => ({ ...prev, [postId]: '' }));
        setShowReplyForm(prev => ({ ...prev, [postId]: false }));
      } else {
        alert('Failed to post reply');
      }
    } catch (error) {
      console.error('Error posting reply:', error);
      alert('Failed to post reply');
    }
  };

  const toggleReplyForm = (postId) => {
    setShowReplyForm(prev => ({ ...prev, [postId]: !prev[postId] }));
    if (!replies[postId]) {
      fetchReplies(postId);
    }
  };

  const renderMessage = ({ item }) => {
    const postReplies = replies[item.id] || [];
    const hasReplies = postReplies.length > 0;
    
    return (
      <Card style={[styles.messageCard, item.isUserPost && styles.userMessageCard]} elevation={2}>
        <Card.Content>
          <View style={styles.messageHeader}>
            <View style={styles.userInfo}>
              <Avatar.Text 
                size={40} 
                label={getInitials(item.username)}
                style={styles.avatar}
              />
              <View style={styles.userDetails}>
                <Text style={styles.username}>
                  {item.username}
                  {item.isUserPost && <Text style={styles.youBadge}> (You)</Text>}
                </Text>
                <Text style={styles.timestamp}>{item.timestamp}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.messageText}>{item.message}</Text>

          <View style={styles.messageFooter}>
            <IconButton
              icon={likedMessages.includes(item.id) ? 'heart' : 'heart-outline'}
              iconColor={likedMessages.includes(item.id) ? '#DC2626' : '#64748B'}
              size={20}
              onPress={() => handleLike(item.id)}
            />
            <Text style={styles.likesCount}>
              {item.likes + (likedMessages.includes(item.id) && !item.isUserPost ? 1 : 0)}
            </Text>
            
            <IconButton
              icon="comment-outline"
              iconColor="#64748B"
              size={20}
              onPress={() => toggleReplyForm(item.id)}
            />
            {hasReplies && (
              <Text style={styles.replyCount}>{postReplies.length}</Text>
            )}
          </View>

          {/* Replies Section */}
          {hasReplies && (
            <View style={styles.repliesContainer}>
              {postReplies.map((reply) => (
                <View key={reply.id} style={styles.replyCard}>
                  <View style={styles.replyHeader}>
                    <Avatar.Text 
                      size={28} 
                      label={getInitials(reply.username)}
                      style={styles.replyAvatar}
                    />
                    <View style={styles.replyUserDetails}>
                      <Text style={styles.replyUsername}>{reply.username}</Text>
                    </View>
                  </View>
                  <Text style={styles.replyText}>{reply.content}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Reply Form */}
          {showReplyForm[item.id] && (
            <View style={styles.replyFormContainer}>
              <TextInput
                value={replyText[item.id] || ''}
                onChangeText={(text) => setReplyText(prev => ({ ...prev, [item.id]: text }))}
                placeholder="Write a reply..."
                mode="outlined"
                multiline
                numberOfLines={2}
                style={styles.replyInput}
                outlineColor="#333"
                activeOutlineColor="#DC2626"
                textColor="#FFFFFF"
                placeholderTextColor="#666"
                theme={{ colors: { onSurfaceVariant: '#999' } }}
              />
              <View style={styles.replyActions}>
                <Button
                  mode="text"
                  onPress={() => setShowReplyForm(prev => ({ ...prev, [item.id]: false }))}
                  textColor="#999"
                  compact
                >
                  Cancel
                </Button>
                <Button
                  mode="contained"
                  onPress={() => handleReply(item.id)}
                  style={styles.replyButton}
                  disabled={!replyText[item.id]?.trim()}
                  compact
                >
                  Reply
                </Button>
              </View>
            </View>
          )}
        </Card.Content>
      </Card>
    );
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <LinearGradient
        colors={['#001F3F', '#0F172A', '#450a0a', '#7f1d1d']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Title style={styles.headerTitle}>Community Forum</Title>
        <Text style={styles.tagline}>Connect with fellow veterans</Text>

        <Surface style={styles.statsCard} elevation={3}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{messages.length}</Text>
              <Text style={styles.statLabel}>Posts</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>5,200+</Text>
              <Text style={styles.statLabel}>Members</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>Active</Text>
              <Text style={styles.statLabel}>24/7</Text>
            </View>
          </View>
        </Surface>
      </LinearGradient>

      <FlatList
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Surface style={styles.infoCard} elevation={1}>
            <Text style={styles.infoIcon}>💬</Text>
            <Text style={styles.infoText}>
              Share experiences, ask questions, and support fellow veterans
            </Text>
          </Surface>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>💬</Text>
            <Text style={styles.emptyText}>No messages yet</Text>
            <Text style={styles.emptySubtext}>Be the first to start a conversation!</Text>
          </View>
        }
      />

      <View style={styles.inputContainer}>
        <TextInput
          value={newMessage}
          onChangeText={setNewMessage}
          placeholder={currentUser ? "Share with the community..." : "Log in to post"}
          mode="outlined"
          multiline
          numberOfLines={2}
          style={styles.messageInput}
          outlineColor="#333"
          activeOutlineColor="#DC2626"
          textColor="#FFFFFF"
          placeholderTextColor="#666"
          disabled={!currentUser}
          theme={{ colors: { onSurfaceVariant: '#999' } }}
        />
        <Button
          mode="contained"
          onPress={handlePostMessage}
          style={styles.postButton}
          icon="send"
          disabled={!newMessage.trim() || !currentUser}
        >
          Post
        </Button>
      </View>
    </KeyboardAvoidingView>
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
    fontSize: 22,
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
  infoCard: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 14,
    margin: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  infoIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  infoText: {
    fontSize: 12,
    color: '#999',
    flex: 1,
  },
  listContent: {
    paddingBottom: 20,
  },
  messageCard: {
    marginHorizontal: 16,
    marginVertical: 6,
    backgroundColor: '#1A1A1A',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  userMessageCard: {
    backgroundColor: '#1A0A0A',
    borderLeftWidth: 3,
    borderLeftColor: '#DC2626',
  },
  messageHeader: {
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    backgroundColor: '#DC2626',
    marginRight: 12,
  },
  userDetails: {
    flex: 1,
  },
  username: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  youBadge: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '600',
  },
  timestamp: {
    fontSize: 12,
    color: '#999',
  },
  messageText: {
    fontSize: 14,
    color: '#CCC',
    lineHeight: 22,
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  likesCount: {
    fontSize: 14,
    color: '#999',
    marginLeft: -8,
  },
  replyCount: {
    fontSize: 14,
    color: '#999',
    marginLeft: -8,
  },
  repliesContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#2A2A2A',
  },
  replyCard: {
    backgroundColor: '#0D0D0D',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 2,
    borderLeftColor: '#333',
  },
  replyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  replyAvatar: {
    backgroundColor: '#333',
    marginRight: 8,
  },
  replyUserDetails: {
    flex: 1,
  },
  replyUsername: {
    fontSize: 13,
    fontWeight: '600',
    color: '#CCC',
  },
  replyText: {
    fontSize: 13,
    color: '#AAA',
    lineHeight: 18,
  },
  replyFormContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#2A2A2A',
  },
  replyInput: {
    backgroundColor: '#0A0A0A',
    marginBottom: 8,
  },
  replyActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  replyButton: {
    backgroundColor: '#DC2626',
  },
  inputContainer: {
    padding: 16,
    backgroundColor: '#1A1A1A',
    borderTopWidth: 1,
    borderTopColor: '#2A2A2A',
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-end',
  },
  messageInput: {
    flex: 1,
    backgroundColor: '#0A0A0A',
    maxHeight: 100,
  },
  postButton: {
    backgroundColor: '#DC2626',
    borderRadius: 10,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    marginTop: 40,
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

export default CommunityScreen;
