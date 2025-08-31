import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const NoteItem = ({ note, onPress, onDelete, onTogglePin }) => {
  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return 'Today';
    } else if (diffDays === 2) {
      return 'Yesterday';
    } else if (diffDays <= 7) {
      return `${diffDays - 1} days ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
      });
    }
  };

  // Truncate content for preview
  const getPreview = (content, maxLength = 80) => {
    if (content.length <= maxLength) {
      return content;
    }
    return content.substring(0, maxLength) + '...';
  };

  // Handle delete with confirmation
  const handleDelete = () => {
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
          onPress: onDelete,
        },
      ]
    );
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { backgroundColor: note.color || '#FFFFFF' },
        note.isPinned && styles.pinnedContainer
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Pin indicator */}
      {note.isPinned && (
        <View style={styles.pinIndicator}>
          <Ionicons name="push-pin" size={12} color="#FF6B6B" />
        </View>
      )}

      {/* Note content */}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {note.title}
        </Text>
        
        <Text style={styles.preview} numberOfLines={3}>
          {getPreview(note.content)}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.date}>
            {formatDate(note.updatedAt || note.createdAt)}
          </Text>
          
          <View style={styles.actions}>
            {/* Pin/Unpin button */}
            <TouchableOpacity
              style={styles.actionButton}
              onPress={onTogglePin}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name={note.isPinned ? "push-pin" : "push-pin-outline"}
                size={16}
                color={note.isPinned ? "#FF6B6B" : "#666"}
              />
            </TouchableOpacity>

            {/* Delete button */}
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleDelete}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="trash-outline" size={16} color="#666" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  pinnedContainer: {
    borderColor: '#FF6B6B',
    borderWidth: 1.5,
  },
  pinIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FFF0F0',
    borderRadius: 8,
    padding: 4,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    paddingRight: 24, // Space for pin indicator
  },
  preview: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    marginLeft: 12,
    padding: 4,
  },
});

export default NoteItem;