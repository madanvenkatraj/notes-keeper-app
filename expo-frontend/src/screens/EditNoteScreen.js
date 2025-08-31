import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { notesApi } from '../services/notesApi';

const EditNoteScreen = ({ navigation, route }) => {
  const { note } = route.params;
  
  const [title, setTitle] = useState(note.title || '');
  const [content, setContent] = useState(note.content || '');
  const [selectedColor, setSelectedColor] = useState(note.color || '#FFFFFF');
  const [isPinned, setIsPinned] = useState(note.isPinned || false);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Available note colors
  const colors = [
    '#FFFFFF', // White
    '#FFE5E5', // Light Pink
    '#E5F3FF', // Light Blue
    '#E5FFE5', // Light Green
    '#FFF5E5', // Light Orange
    '#F0E5FF', // Light Purple
    '#FFE5F5', // Light Rose
    '#E5FFFF', // Light Cyan
  ];

  // Check for changes
  useEffect(() => {
    const hasChanged = (
      title !== note.title ||
      content !== note.content ||
      selectedColor !== note.color ||
      isPinned !== note.isPinned
    );
    setHasChanges(hasChanged);
  }, [title, content, selectedColor, isPinned, note]);

  // Validate form inputs
  const validateInputs = () => {
    if (!title.trim()) {
      Alert.alert('Validation Error', 'Please enter a title for your note');
      return false;
    }
    
    if (!content.trim()) {
      Alert.alert('Validation Error', 'Please enter some content for your note');
      return false;
    }
    
    if (title.trim().length > 100) {
      Alert.alert('Validation Error', 'Title must be less than 100 characters');
      return false;
    }
    
    if (content.trim().length > 5000) {
      Alert.alert('Validation Error', 'Content must be less than 5000 characters');
      return false;
    }

    return true;
  };

  // Handle save note
  const handleSave = async () => {
    if (!validateInputs()) {
      return;
    }

    setSaving(true);
    try {
      const noteData = {
        title: title.trim(),
        content: content.trim(),
        color: selectedColor,
        isPinned: isPinned,
      };

      const response = await notesApi.updateNote(note.id, noteData);
      
      if (response.success) {
        Alert.alert(
          'Success',
          'Note updated successfully!',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      }
    } catch (error) {
      Alert.alert(
        'Connection Error',
        'Unable to save changes. Please check your internet connection and make sure the backend server is running. The app is currently in offline mode with demo data.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } finally {
      setSaving(false);
    }
  };

  // Handle delete note
  const handleDelete = () => {
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this note? This action cannot be undone.',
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
              await notesApi.deleteNote(note.id);
              Alert.alert(
                'Success',
                'Note deleted successfully!',
                [
                  {
                    text: 'OK',
                    onPress: () => navigation.goBack(),
                  },
                ]
              );
            } catch (error) {
              Alert.alert(
                'Connection Error',
                'Unable to delete note. This feature requires an internet connection and running backend server.',
                [
                  {
                    text: 'OK',
                  },
                ]
              );
            }
          },
        },
      ]
    );
  };

  // Handle cancel
  const handleCancel = () => {
    if (hasChanges) {
      Alert.alert(
        'Discard Changes',
        'Are you sure you want to discard your changes?',
        [
          {
            text: 'Keep Editing',
            style: 'cancel',
          },
          {
            text: 'Discard',
            style: 'destructive',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  // Toggle pin status
  const handleTogglePin = () => {
    setIsPinned(!isPinned);
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel} style={styles.headerButton}>
          <Ionicons name="chevron-back" size={24} color="#007AFF" />
          <Text style={styles.headerButtonText}>Cancel</Text>
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Edit Note</Text>
        
        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={handleTogglePin}
            style={styles.headerIconButton}
          >
            <Ionicons
              name={isPinned ? "push-pin" : "push-pin-outline"}
              size={20}
              color={isPinned ? "#FF6B6B" : "#666"}
            />
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={handleDelete}
            style={styles.headerIconButton}
          >
            <Ionicons name="trash-outline" size={20} color="#FF3B30" />
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={handleSave}
            style={[styles.headerButton, styles.saveButton]}
            disabled={saving || !hasChanges}
          >
            <Text style={[
              styles.headerButtonText,
              styles.saveButtonText,
              (!hasChanges || saving) && styles.disabledButtonText
            ]}>
              {saving ? 'Saving...' : 'Save'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          {/* Note Info */}
          <View style={styles.noteInfo}>
            <Text style={styles.noteInfoText}>
              Created: {formatDate(note.createdAt)}
            </Text>
            {note.updatedAt !== note.createdAt && (
              <Text style={styles.noteInfoText}>
                Last modified: {formatDate(note.updatedAt)}
              </Text>
            )}
          </View>

          {/* Color Selector */}
          <View style={styles.colorSection}>
            <Text style={styles.sectionTitle}>Note Color</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.colorScrollView}
              contentContainerStyle={styles.colorContainer}
            >
              {colors.map((color, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.colorButton,
                    { backgroundColor: color },
                    selectedColor === color && styles.selectedColorButton,
                  ]}
                  onPress={() => setSelectedColor(color)}
                >
                  {selectedColor === color && (
                    <Ionicons name="checkmark" size={16} color="#007AFF" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Note Form */}
          <View style={[styles.noteContainer, { backgroundColor: selectedColor }]}>
            {/* Pin Status */}
            {isPinned && (
              <View style={styles.pinStatus}>
                <Ionicons name="push-pin" size={14} color="#FF6B6B" />
                <Text style={styles.pinStatusText}>Pinned Note</Text>
              </View>
            )}

            {/* Title Input */}
            <TextInput
              style={styles.titleInput}
              placeholder="Note title..."
              value={title}
              onChangeText={setTitle}
              placeholderTextColor="#999"
              maxLength={100}
            />

            {/* Content Input */}
            <TextInput
              style={styles.contentInput}
              placeholder="Start writing your note here..."
              value={content}
              onChangeText={setContent}
              placeholderTextColor="#999"
              multiline
              textAlignVertical="top"
              maxLength={5000}
            />

            {/* Character Count */}
            <View style={styles.characterCount}>
              <Text style={styles.characterCountText}>
                Title: {title.length}/100 • Content: {content.length}/5000
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  headerButtonText: {
    fontSize: 16,
    color: '#007AFF',
    marginLeft: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIconButton: {
    padding: 8,
    marginHorizontal: 4,
  },
  saveButton: {
    backgroundColor: '#007AFF',
    borderRadius: 6,
    paddingHorizontal: 12,
    marginLeft: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 0,
  },
  disabledButtonText: {
    color: '#999',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
    padding: 16,
  },
  noteInfo: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  noteInfoText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  colorSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  colorScrollView: {
    maxHeight: 50,
  },
  colorContainer: {
    paddingVertical: 5,
  },
  colorButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  selectedColorButton: {
    borderColor: '#007AFF',
    borderWidth: 3,
  },
  noteContainer: {
    borderRadius: 12,
    padding: 16,
    minHeight: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  pinStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF0F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  pinStatusText: {
    fontSize: 12,
    color: '#FF6B6B',
    fontWeight: '600',
    marginLeft: 4,
  },
  titleInput: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 8,
  },
  contentInput: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    flex: 1,
    minHeight: 300,
  },
  characterCount: {
    marginTop: 12,
    alignItems: 'flex-end',
  },
  characterCountText: {
    fontSize: 12,
    color: '#999',
  },
});

export default EditNoteScreen;