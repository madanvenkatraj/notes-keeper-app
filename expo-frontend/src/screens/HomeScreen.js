import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  RefreshControl,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { notesApi } from '../services/notesApi';
import NoteItem from '../components/NoteItem';

const HomeScreen = ({ navigation }) => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  // Mock data for offline functionality
  const mockNotes = [
    {
      id: '1',
      title: 'Welcome to Notes Keeper',
      content: 'This is your first note! You can create, edit, delete, and pin notes. Try tapping the + button to create a new note.',
      isPinned: true,
      color: '#E5F3FF',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '2',
      title: 'Sample Note',
      content: 'This is a sample note to show you how the app works. You can search for notes, change their colors, and pin important ones.',
      isPinned: false,
      color: '#FFE5E5',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
    }
  ];

  // Fetch notes from API with fallback to offline mode
  const fetchNotes = useCallback(async (search = '') => {
    try {
      setLoading(search === '');
      
      // Try to fetch from API first
      const response = await notesApi.getAllNotes(search);
      if (response.success) {
        setNotes(response.data);
        setIsOffline(false);
      }
    } catch (error) {
      console.log('API Error, switching to offline mode:', error.message);
      setIsOffline(true);
      
      // Filter mock data for search
      let filteredNotes = mockNotes;
      if (search.trim()) {
        filteredNotes = mockNotes.filter(note =>
          note.title.toLowerCase().includes(search.toLowerCase()) ||
          note.content.toLowerCase().includes(search.toLowerCase())
        );
      }
      
      // Sort by pinned status first, then by update date
      filteredNotes.sort((a, b) => {
        if (a.isPinned !== b.isPinned) {
          return a.isPinned ? -1 : 1;
        }
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      });
      
      setNotes(filteredNotes);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // Handle search with debounce
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (isSearching || searchText.trim() !== '') {
        fetchNotes(searchText);
      } else if (searchText === '') {
        fetchNotes();
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchText, isSearching, fetchNotes]);

  // Pull to refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setSearchText('');
    setIsSearching(false);
    fetchNotes();
  }, [fetchNotes]);

  // Handle search input changes
  const handleSearchChange = (text) => {
    setSearchText(text);
    setIsSearching(true);
  };

  // Clear search
  const clearSearch = () => {
    setSearchText('');
    setIsSearching(false);
  };

  // Handle note press (view/edit)
  const handleNotePress = (note) => {
    navigation.navigate('EditNote', { note });
  };

  // Handle delete note
  const handleDeleteNote = async (noteId) => {
    if (isOffline) {
      Alert.alert(
        'Offline Mode',
        'This feature is not available in offline mode. Please connect to the internet and restart the app.',
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this note?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await notesApi.deleteNote(noteId);
              await fetchNotes(searchText);
              Alert.alert('Success', 'Note deleted successfully');
            } catch (error) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  // Handle toggle pin
  const handleTogglePin = async (noteId) => {
    if (isOffline) {
      Alert.alert(
        'Offline Mode',
        'This feature is not available in offline mode. Please connect to the internet and restart the app.',
        [{ text: 'OK' }]
      );
      return;
    }

    try {
      await notesApi.togglePin(noteId);
      await fetchNotes(searchText);
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  // Render note item
  const renderNoteItem = ({ item }) => (
    <NoteItem
      note={item}
      onPress={() => handleNotePress(item)}
      onDelete={() => handleDeleteNote(item.id)}
      onTogglePin={() => handleTogglePin(item.id)}
    />
  );

  // Render empty state
  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="document-text-outline" size={80} color="#ccc" />
      <Text style={styles.emptyTitle}>
        {searchText ? 'No notes found' : 'No notes yet'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {searchText 
          ? 'Try adjusting your search terms' 
          : 'Tap the + button to create your first note'
        }
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>My Notes</Text>
          {isOffline && (
            <View style={styles.offlineIndicator}>
              <Ionicons name="cloud-offline" size={12} color="#FF6B6B" />
              <Text style={styles.offlineText}>Offline</Text>
            </View>
          )}
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('AddNote')}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search notes..."
            value={searchText}
            onChangeText={handleSearchChange}
            placeholderTextColor="#666"
          />
          {searchText ? (
            <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Notes List */}
      {loading && notes.length === 0 ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading notes...</Text>
        </View>
      ) : (
        <FlatList
          data={notes}
          renderItem={renderNoteItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContainer,
            notes.length === 0 && styles.listContainerEmpty
          ]}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  offlineIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  offlineText: {
    fontSize: 12,
    color: '#FF6B6B',
    marginLeft: 4,
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButton: {
    backgroundColor: '#007AFF',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    padding: 4,
  },
  listContainer: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  listContainerEmpty: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default HomeScreen;