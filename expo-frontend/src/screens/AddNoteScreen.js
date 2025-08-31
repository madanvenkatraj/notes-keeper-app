import React, { useState } from 'react';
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

const AddNoteScreen = ({ navigation }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedColor, setSelectedColor] = useState('#FFFFFF');
  const [saving, setSaving] = useState(false);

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
      };

      const response = await notesApi.createNote(noteData);
      
      if (response.success) {
        Alert.alert(
          'Success',
          'Note created successfully!',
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
        'Unable to save note. Please check your internet connection and make sure the backend server is running. The app is currently in offline mode with demo data.',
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

  // Handle cancel
  const handleCancel = () => {
    if (title.trim() || content.trim()) {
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

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel} style={styles.headerButton}>
          <Ionicons name="chevron-back" size={24} color="#007AFF" />
          <Text style={styles.headerButtonText}>Cancel</Text>
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>New Note</Text>
        
        <TouchableOpacity
          onPress={handleSave}
          style={[styles.headerButton, styles.saveButton]}
          disabled={saving}
        >
          <Text style={[styles.headerButtonText, styles.saveButtonText]}>
            {saving ? 'Saving...' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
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
            {/* Title Input */}
            <TextInput
              style={styles.titleInput}
              placeholder="Note title..."
              value={title}
              onChangeText={setTitle}
              placeholderTextColor="#999"
              maxLength={100}
              autoFocus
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
  saveButton: {
    backgroundColor: '#007AFF',
    borderRadius: 6,
    paddingHorizontal: 12,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 0,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
    padding: 16,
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

export default AddNoteScreen;