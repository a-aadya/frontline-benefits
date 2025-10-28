import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, FlatList, TouchableOpacity } from 'react-native';
import { Text, Card, Button, Checkbox, ProgressBar } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

const RunCardsScreen = ({ route, navigation }) => {
  const { currentUser, apiUrl } = useAuth();
  const [runCards, setRunCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedCard, setExpandedCard] = useState(null);

  useEffect(() => {
    loadRunCards();
  }, []);

  const loadRunCards = async () => {
    try {
      const token = currentUser?.token;
      if (!token) return;

      const response = await fetch(`${apiUrl}/api/runcards`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setRunCards(data.runCards || []);
    } catch (error) {
      console.error('Error loading run cards:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleStep = async (cardId, stepId) => {
    const card = runCards.find(c => c.id === cardId);
    if (!card) return;

    const updatedSteps = card.steps.map(step =>
      step.id === stepId
        ? { ...step, status: step.status === 'done' ? 'todo' : 'done' }
        : step
    );

    const completedCount = updatedSteps.filter(s => s.status === 'done').length;
    const newStatus =
      completedCount === 0 ? 'Not started' :
        completedCount === updatedSteps.length ? 'Submitted' :
          'In progress';

    try {
      const token = currentUser?.token;
      const response = await fetch(`${apiUrl}/api/runcards/${cardId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ steps: updatedSteps, status: newStatus }),
      });

      if (response.ok) {
        loadRunCards();
      }
    } catch (error) {
      console.error('Error updating run card:', error);
    }
  };

  const getProgressColor = (status) => {
    switch (status) {
      case 'Not started': return '#666666';
      case 'In progress': return '#DC2626';
      case 'Submitted': return '#10B981';
      case 'Decision expected': return '#F59E0B';
      default: return '#666666';
    }
  };

  const renderRunCard = ({ item }) => {
    const completedSteps = item.steps.filter(s => s.status === 'done').length;
    const progress = completedSteps / item.steps.length;
    const isExpanded = expandedCard === item.id;

    return (
      <Card style={styles.runCard}>
        <Card.Content>
          <TouchableOpacity onPress={() => setExpandedCard(isExpanded ? null : item.id)}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Run Card #{item.id}</Text>
              <View style={[styles.statusBadge, { backgroundColor: getProgressColor(item.status) }]}>
                <Text style={styles.statusText}>{item.status}</Text>
              </View>
            </View>

            <View style={styles.progressSection}>
              <Text style={styles.progressText}>
                {completedSteps} of {item.steps.length} steps completed
              </Text>
              <ProgressBar
                progress={progress}
                color={getProgressColor(item.status)}
                style={styles.progressBar}
              />
            </View>
          </TouchableOpacity>

          {isExpanded && (
            <View style={styles.stepsContainer}>
              <Text style={styles.stepsTitle}>Steps:</Text>
              {item.steps.map((step) => (
                <View key={step.id} style={styles.stepRow}>
                  <Checkbox
                    status={step.status === 'done' ? 'checked' : 'unchecked'}
                    onPress={() => toggleStep(item.id, step.id)}
                    color="#DC2626"
                  />
                  <Text style={[
                    styles.stepText,
                    step.status === 'done' && styles.stepTextDone
                  ]}>
                    {step.text}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </Card.Content>
      </Card>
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
          <View>
            <Text style={styles.headerTitle}>Run Cards</Text>
            <Text style={styles.tagline}>Track your applications</Text>
          </View>
          <Ionicons name="list" size={28} color="#FFFFFF" />
        </View>
      </LinearGradient>

      <FlatList
        data={runCards}
        renderItem={renderRunCard}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={60} color="#666666" />
            <Text style={styles.emptyText}>No Run Cards yet</Text>
            <Text style={styles.emptySubtext}>
              Start a Run Card from the Dispatch screen
            </Text>
            <Button
              mode="contained"
              onPress={() => navigation.navigate('DispatchMain')}
              style={styles.goButton}
              buttonColor="#DC2626"
            >
              Go to Dispatch
            </Button>
          </View>
        )}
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
    paddingTop: 30,
    paddingBottom: 25,
    paddingHorizontal: 25,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  listContainer: {
    padding: 20,
  },
  runCard: {
    backgroundColor: '#0D0D0D',
    marginBottom: 15,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1A1A1A',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  progressSection: {
    marginBottom: 10,
  },
  progressText: {
    fontSize: 13,
    color: '#CCCCCC',
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1A1A1A',
  },
  stepsContainer: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#1A1A1A',
  },
  stepsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: '#CCCCCC',
    marginLeft: 8,
  },
  stepTextDone: {
    textDecorationLine: 'line-through',
    color: '#666666',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#CCCCCC',
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666666',
    marginTop: 8,
    marginBottom: 20,
  },
  goButton: {
    borderRadius: 12,
  },
});

export default RunCardsScreen;
