import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, RefreshControl, Image, Modal } from 'react-native';
import { Card, Title, Button, Surface, ActivityIndicator } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';

const BlogScreen = () => {
  const { currentUser, apiUrl } = useAuth();
  const [posts, setPosts] = useState([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [nextCursor, setNextCursor] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (currentUser) {
      loadPosts();
    }
  }, [currentUser]);

  const loadPosts = async (cursor = null) => {
    if (!currentUser?.token) return;
    
    try {
      setLoading(true);
      const url = cursor 
        ? `${apiUrl}/api/blog/posts?cursor=${cursor}&limit=20`
        : `${apiUrl}/api/blog/posts?limit=20`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${currentUser.token}`
        }
      });

      const data = await response.json();
      
      if (response.ok) {
        if (cursor) {
          setPosts([...posts, ...data.posts]);
        } else {
          setPosts(data.posts);
        }
        setNextCursor(data.nextCursor);
      } else {
        console.error('Error loading posts:', data);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadPosts();
  };

  const pickImage = async () => {
    if (selectedImages.length >= 4) {
      Alert.alert('Limit Reached', 'You can only add up to 4 images per post');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled) {
      setSelectedImages([...selectedImages, result.assets[0].uri]);
    }
  };

  const removeImage = (index) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== index));
  };

  const handleCreatePost = async () => {
    if (!newPostContent.trim()) {
      Alert.alert('Error', 'Please enter some content for your post');
      return;
    }

    if (newPostContent.length > 1000) {
      Alert.alert('Error', 'Post content must be 1000 characters or less');
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/api/blog/posts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${currentUser.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          content: newPostContent,
          imageUrls: selectedImages
        })
      });

      const data = await response.json();

      if (response.ok) {
        setNewPostContent('');
        setSelectedImages([]);
        loadPosts();
        Alert.alert('Success', 'Post created successfully!');
      } else {
        Alert.alert('Error', data.message || 'Failed to create post');
      }
    } catch (error) {
      console.error('Error creating post:', error);
      Alert.alert('Error', 'Failed to create post. Please try again.');
    }
  };

  const handleToggleLike = async (postId, currentlyLiked) => {
    try {
      const method = currentlyLiked ? 'DELETE' : 'POST';
      const response = await fetch(`${apiUrl}/api/blog/posts/${postId}/like`, {
        method,
        headers: {
          'Authorization': `Bearer ${currentUser.token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setPosts(posts.map(post => 
          post.id === postId 
            ? { ...post, likesCount: data.likesCount, viewerHasLiked: data.viewerHasLiked }
            : post
        ));
      } else {
        console.error('Error toggling like:', data);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleViewComments = async (post) => {
    setSelectedPost(post);
    setShowCommentsModal(true);
    await loadComments(post.id);
  };

  const loadComments = async (postId) => {
    try {
      const response = await fetch(`${apiUrl}/api/blog/posts/${postId}/comments`, {
        headers: {
          'Authorization': `Bearer ${currentUser.token}`
        }
      });

      const data = await response.json();
      if (response.ok) {
        setComments(data.comments || []);
      }
    } catch (error) {
      console.error('Error loading comments:', error);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) {
      Alert.alert('Error', 'Please enter a comment');
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/api/blog/posts/${selectedPost.id}/comments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${currentUser.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ content: newComment })
      });

      const data = await response.json();

      if (response.ok) {
        setNewComment('');
        await loadComments(selectedPost.id);
        setPosts(posts.map(post => 
          post.id === selectedPost.id 
            ? { ...post, commentsCount: post.commentsCount + 1 }
            : post
        ));
      } else {
        Alert.alert('Error', data.message || 'Failed to add comment');
      }
    } catch (error) {
      console.error('Error adding comment:', error);
      Alert.alert('Error', 'Failed to add comment');
    }
  };

  const handleCloseComments = () => {
    setShowCommentsModal(false);
    setSelectedPost(null);
    setComments([]);
    setNewComment('');
  };

  const handleDeletePost = async (postId) => {
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`${apiUrl}/api/blog/posts/${postId}`, {
                method: 'DELETE',
                headers: {
                  'Authorization': `Bearer ${currentUser.token}`
                }
              });

              if (response.ok) {
                setPosts(posts.filter(post => post.id !== postId));
                Alert.alert('Success', 'Post deleted successfully');
              } else {
                const data = await response.json();
                Alert.alert('Error', data.message || 'Failed to delete post');
              }
            } catch (error) {
              console.error('Error deleting post:', error);
              Alert.alert('Error', 'Failed to delete post');
            }
          }
        }
      ]
    );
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
          <Title style={styles.headerTitle}>Community Blog</Title>
          <Text style={styles.tagline}>Connect with veterans and first responders</Text>
        </LinearGradient>
        <View style={styles.loginPrompt}>
          <Ionicons name="lock-closed" size={60} color="#DC2626" />
          <Text style={styles.loginPromptText}>Please log in to view and create blog posts</Text>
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
        <Title style={styles.headerTitle}>Community Blog</Title>
        <Text style={styles.tagline}>Share your experiences and connect</Text>
      </LinearGradient>

      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Surface style={styles.createPostCard} elevation={2}>
          <Text style={styles.createPostTitle}>Create a Post</Text>
          <TextInput
            style={styles.postInput}
            placeholder="Share your thoughts... (max 1000 characters)"
            placeholderTextColor="#94A3B8"
            value={newPostContent}
            onChangeText={setNewPostContent}
            multiline
            maxLength={1000}
          />
          
          {selectedImages.length > 0 && (
            <View style={styles.selectedImagesContainer}>
              {selectedImages.map((uri, index) => (
                <View key={index} style={styles.imagePreview}>
                  <Image source={{ uri }} style={styles.previewImage} />
                  <TouchableOpacity 
                    style={styles.removeImageButton}
                    onPress={() => removeImage(index)}
                  >
                    <Ionicons name="close-circle" size={24} color="#DC2626" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          <View style={styles.createPostFooter}>
            <View style={styles.leftActions}>
              <TouchableOpacity onPress={pickImage} style={styles.imagePickerButton}>
                <Ionicons name="image-outline" size={24} color="#0F172A" />
                <Text style={styles.imageCount}>{selectedImages.length}/4</Text>
              </TouchableOpacity>
              <Text style={styles.charCount}>{newPostContent.length}/1000</Text>
            </View>
            <Button 
              mode="contained" 
              onPress={handleCreatePost}
              style={styles.postButton}
              labelStyle={styles.postButtonLabel}
            >
              Post
            </Button>
          </View>
        </Surface>

        {loading && !refreshing ? (
          <ActivityIndicator size="large" color="#DC2626" style={styles.loader} />
        ) : (
          <>
            {posts.map((post) => (
              <Card key={post.id} style={styles.postCard}>
                <Card.Content>
                  <View style={styles.postHeader}>
                    <View style={styles.userInfo}>
                      <Ionicons name="person-circle" size={40} color="#0F172A" />
                      <View style={styles.userDetails}>
                        <Text style={styles.username}>{post.username}</Text>
                        <Text style={styles.timestamp}>
                          {new Date(post.createdAt).toLocaleString()}
                        </Text>
                      </View>
                    </View>
                    {currentUser.id === post.userId && (
                      <TouchableOpacity onPress={() => handleDeletePost(post.id)}>
                        <Ionicons name="trash-outline" size={20} color="#DC2626" />
                      </TouchableOpacity>
                    )}
                  </View>
                  
                  <Text style={styles.postContent}>{post.content}</Text>
                  
                  {post.imageUrls && post.imageUrls.length > 0 && (
                    <View style={styles.imagesContainer}>
                      {post.imageUrls.map((url, index) => (
                        <Image 
                          key={index} 
                          source={{ uri: url }} 
                          style={styles.postImage}
                        />
                      ))}
                    </View>
                  )}

                  <View style={styles.postActions}>
                    <TouchableOpacity 
                      style={styles.actionButton}
                      onPress={() => handleToggleLike(post.id, post.viewerHasLiked)}
                    >
                      <Ionicons 
                        name={post.viewerHasLiked ? "heart" : "heart-outline"} 
                        size={22} 
                        color={post.viewerHasLiked ? "#DC2626" : "#64748B"} 
                      />
                      <Text style={[styles.actionText, post.viewerHasLiked && styles.actionTextActive]}>
                        {post.likesCount}
                      </Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      style={styles.actionButton}
                      onPress={() => handleViewComments(post)}
                    >
                      <Ionicons name="chatbubble-outline" size={22} color="#64748B" />
                      <Text style={styles.actionText}>{post.commentsCount}</Text>
                    </TouchableOpacity>
                  </View>
                </Card.Content>
              </Card>
            ))}

            {nextCursor && !loading && (
              <Button 
                mode="outlined" 
                onPress={() => loadPosts(nextCursor)}
                style={styles.loadMoreButton}
              >
                Load More
              </Button>
            )}
          </>
        )}
      </ScrollView>

      <Modal
        visible={showCommentsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCloseComments}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Comments</Text>
              <TouchableOpacity onPress={handleCloseComments}>
                <Ionicons name="close" size={28} color="#0F172A" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.commentsScrollView}>
              {comments.length === 0 ? (
                <Text style={styles.noCommentsText}>No comments yet. Be the first to comment!</Text>
              ) : (
                comments.map((comment) => (
                  <View key={comment.id} style={styles.commentCard}>
                    <View style={styles.commentHeader}>
                      <Ionicons name="person-circle" size={32} color="#0F172A" />
                      <View style={styles.commentInfo}>
                        <Text style={styles.commentUsername}>{comment.username}</Text>
                        <Text style={styles.commentTimestamp}>
                          {new Date(comment.createdAt).toLocaleString()}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.commentContent}>{comment.content}</Text>
                  </View>
                ))
              )}
            </ScrollView>

            <View style={styles.addCommentSection}>
              <TextInput
                style={styles.commentInput}
                placeholder="Write a comment... (max 500 characters)"
                placeholderTextColor="#94A3B8"
                value={newComment}
                onChangeText={setNewComment}
                multiline
                maxLength={500}
              />
              <TouchableOpacity 
                style={styles.sendCommentButton}
                onPress={handleAddComment}
              >
                <Ionicons name="send" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  scrollView: {
    flex: 1,
  },
  createPostCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  createPostTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 12,
  },
  postInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: '#0F172A',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  selectedImagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
  },
  imagePreview: {
    width: 80,
    height: 80,
    marginRight: 8,
    marginBottom: 8,
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  createPostFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  imagePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  imageCount: {
    marginLeft: 4,
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  charCount: {
    fontSize: 12,
    color: '#64748B',
  },
  postButton: {
    backgroundColor: '#DC2626',
  },
  postButtonLabel: {
    color: '#FFFFFF',
  },
  loader: {
    marginTop: 40,
  },
  postCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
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
  timestamp: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  postContent: {
    fontSize: 15,
    color: '#1E293B',
    lineHeight: 22,
    marginBottom: 12,
  },
  imagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    marginBottom: 12,
  },
  postImage: {
    width: '48%',
    height: 150,
    borderRadius: 8,
    marginRight: '2%',
    marginBottom: 8,
  },
  postActions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 24,
  },
  actionText: {
    fontSize: 14,
    color: '#64748B',
    marginLeft: 6,
    fontWeight: '600',
  },
  actionTextActive: {
    color: '#DC2626',
  },
  loadMoreButton: {
    margin: 16,
    borderColor: '#DC2626',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  commentsScrollView: {
    maxHeight: '60%',
    paddingHorizontal: 20,
  },
  noCommentsText: {
    textAlign: 'center',
    color: '#64748B',
    fontSize: 14,
    paddingVertical: 40,
  },
  commentCard: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  commentInfo: {
    marginLeft: 12,
  },
  commentUsername: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  commentTimestamp: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  commentContent: {
    fontSize: 14,
    color: '#1E293B',
    lineHeight: 20,
    marginLeft: 44,
  },
  addCommentSection: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  commentInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#0F172A',
    maxHeight: 100,
    marginRight: 12,
  },
  sendCommentButton: {
    backgroundColor: '#DC2626',
    borderRadius: 8,
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default BlogScreen;
