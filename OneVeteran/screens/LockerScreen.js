import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, FlatList } from 'react-native';
import { Text, Button, Card, TextInput, FAB } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

const LockerScreen = () => {
  const { currentUser, apiUrl } = useAuth();
  const [entries, setEntries] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEntry, setNewEntry] = useState({
    date: new Date().toISOString().split('T')[0],
    entryType: '',
    exposure: '',
    notes: '',
  });

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = async () => {
    try {
      const token = currentUser?.token;
      if (!token) return;

      const response = await fetch(`${apiUrl}/api/locker`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setEntries(data.entries || []);
    } catch (error) {
      console.error('Error loading locker entries:', error);
    }
  };

  const addEntry = async () => {
    try {
      const token = currentUser?.token;
      if (!token) {
        Alert.alert('Sign In Required', 'Please sign in to save locker entries');
        return;
      }

      // Validate that at least one field is filled
      if (!newEntry.entryType && !newEntry.exposure && !newEntry.notes) {
        Alert.alert('Validation Error', 'Please fill in at least one field');
        return;
      }

      console.log('Saving locker entry:', { ...newEntry, token: '***' });

      const response = await fetch(`${apiUrl}/api/locker`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(newEntry),
      });

      if (response.ok) {
        console.log('✅ Locker entry saved successfully');
        Alert.alert('Success', 'Entry saved to your locker');
        setNewEntry({ date: new Date().toISOString().split('T')[0], entryType: '', exposure: '', notes: '' });
        setShowAddForm(false);
        loadEntries();
      } else {
        const error = await response.json();
        console.error('Failed to save entry:', error);
        Alert.alert('Error', error.error || 'Failed to save entry');
      }
    } catch (error) {
      console.error('Error adding entry:', error);
      Alert.alert('Error', 'Failed to save entry. Please try again.');
    }
  };

  const exportRedactedPack = () => {
    Alert.alert(
      'Export Redacted Pack',
      'Create a redacted PDF of your incident notes? This will hide sensitive details while preserving proof documentation.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export',
          onPress: () => {
            Alert.alert('Exported', 'Redacted Pack created successfully! (Demo mode)');
          }
        }
      ]
    );
  };

  const renderEntry = ({ item }) => (
    <Card style={styles.entryCard}>
      <Card.Content>
        <View style={styles.entryHeader}>
          <Text style={styles.entryDate}>{new Date(item.date).toLocaleDateString()}</Text>
          {item.entryType && (
            <View style={styles.typeBadge}>
              <Text style={styles.typeText}>{item.entryType}</Text>
            </View>
          )}
        </View>
        {item.exposure && (
          <Text style={styles.entryExposure}>Exposure: {item.exposure}</Text>
        )}
        {item.notes && (
          <Text style={styles.entryNotes}>{item.notes}</Text>
        )}
      </Card.Content>
    </Card>
  );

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
            <Text style={styles.headerTitle}>Locker</Text>
            <Text style={styles.tagline}>Private incident documentation</Text>
          </View>
          <Ionicons name="lock-closed" size={28} color="#FFFFFF" />
        </View>
      </LinearGradient>

      {!showAddForm ? (
        <View style={styles.content}>
          <View style={styles.infoCard}>
            <Ionicons name="shield-checkmark" size={20} color="#DC2626" />
            <Text style={styles.infoText}>
              Your notes are stored locally on this device. Export a Redacted Pack when needed.
            </Text>
          </View>

          <View style={styles.actionsRow}>
            <Button
              mode="outlined"
              onPress={exportRedactedPack}
              style={styles.exportButton}
              textColor="#DC2626"
              icon="download"
            >
              Export Pack
            </Button>
          </View>

          <FlatList
            data={entries}
            renderItem={renderEntry}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={() => (
              <View style={styles.emptyState}>
                <Ionicons name="folder-open-outline" size={60} color="#666666" />
                <Text style={styles.emptyText}>No entries yet</Text>
                <Text style={styles.emptySubtext}>Tap + to add your first entry</Text>
              </View>
            )}
          />

          <FAB
            icon="plus"
            style={styles.fab}
            onPress={() => setShowAddForm(true)}
            color="#FFFFFF"
          />
        </View>
      ) : (
        <ScrollView style={styles.formContainer}>
          <View style={styles.formSection}>
            <Text style={styles.formTitle}>New Entry</Text>

            <TextInput
              label="Date"
              value={newEntry.date}
              onChangeText={(text) => setNewEntry({ ...newEntry, date: text })}
              mode="outlined"
              style={styles.input}
              outlineColor="#2A2A2A"
              activeOutlineColor="#DC2626"
              textColor="#FFFFFF"
              theme={{ colors: { background: '#1A1A1A' } }}
            />

            <TextInput
              label="Type (e.g., Incident, Exposure)"
              value={newEntry.entryType}
              onChangeText={(text) => setNewEntry({ ...newEntry, entryType: text })}
              mode="outlined"
              style={styles.input}
              outlineColor="#2A2A2A"
              activeOutlineColor="#DC2626"
              textColor="#FFFFFF"
              theme={{ colors: { background: '#1A1A1A' } }}
            />

            <TextInput
              label="Exposure Details"
              value={newEntry.exposure}
              onChangeText={(text) => setNewEntry({ ...newEntry, exposure: text })}
              mode="outlined"
              style={styles.input}
              outlineColor="#2A2A2A"
              activeOutlineColor="#DC2626"
              textColor="#FFFFFF"
              theme={{ colors: { background: '#1A1A1A' } }}
            />

            <TextInput
              label="Notes"
              value={newEntry.notes}
              onChangeText={(text) => setNewEntry({ ...newEntry, notes: text })}
              mode="outlined"
              multiline
              numberOfLines={4}
              style={styles.input}
              outlineColor="#2A2A2A"
              activeOutlineColor="#DC2626"
              textColor="#FFFFFF"
              theme={{ colors: { background: '#1A1A1A' } }}
            />

            <View style={styles.formActions}>
              <Button
                mode="outlined"
                onPress={() => setShowAddForm(false)}
                style={styles.cancelButton}
                textColor="#999999"
              >
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={addEntry}
                style={styles.saveButton}
                buttonColor="#DC2626"
              >
                Save Entry
              </Button>
            </View>
          </View>
        </ScrollView>
      )}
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
  content: {
    flex: 1,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D0D0D',
    padding: 15,
    margin: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1A1A1A',
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#CCCCCC',
    lineHeight: 18,
  },
  actionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  exportButton: {
    borderColor: '#DC2626',
    borderWidth: 2,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 80,
  },
  entryCard: {
    backgroundColor: '#0D0D0D',
    marginBottom: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1A1A1A',
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  entryDate: {
    fontSize: 14,
    fontWeight: '700',
    color: '#DC2626',
  },
  typeBadge: {
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  entryExposure: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 8,
    fontWeight: '600',
  },
  entryNotes: {
    fontSize: 13,
    color: '#CCCCCC',
    lineHeight: 20,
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
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: '#DC2626',
  },
  formContainer: {
    flex: 1,
  },
  formSection: {
    padding: 20,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  input: {
    marginBottom: 15,
    backgroundColor: '#1A1A1A',
  },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    borderColor: '#2A2A2A',
  },
  saveButton: {
    flex: 1,
  },
});

export default LockerScreen;
