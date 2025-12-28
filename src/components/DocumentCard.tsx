import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, Dimensions } from 'react-native';
import { EnhancedDocument } from '../context/QuickPrintContext';
import CustomDropdown from "./CustomDropdown"
import { ValidationError } from '../utils/validation';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { Image } from 'react-native';


interface DocumentCardProps {
  document: EnhancedDocument;
  onUpdate: (document: EnhancedDocument) => void;
  onRemove: (documentId: number) => void;
  validationErrors: ValidationError[];
  canRemove: boolean;
}

const PAPER_SIZES = [
  { label: 'A4', value: 'A4' },
  { label: 'A3', value: 'A3' },
  { label: 'Letter', value: 'Letter' },
  { label: 'Legal', value: 'Legal' },
];

const PAPER_TEXTURES = [
  { label: 'Matte', value: 'Matte' },
  { label: 'Glossy', value: 'Glossy' },
  { label: 'Plain', value: 'Plain' },
  { label: 'Photo Paper', value: 'Photo Paper' },
];

const COLOR_MODES = [
  { label: 'Color', value: 'color' },
  { label: 'Black & White', value: 'blackwhite' },
];

const { width } = Dimensions.get('window');


export function DocumentCard({
  document,
  onUpdate,
  onRemove,
  validationErrors,
  canRemove
}: DocumentCardProps) {
  const [isExpanded, setIsExpanded] = useState(document.expanded);

  const handleFieldUpdate = (field: keyof EnhancedDocument, value: any) => {
    console.log(`Updating document ${document.id}: ${field} = ${value}`);
    const updatedDocument = { ...document, [field]: value };
    onUpdate(updatedDocument);
  };

  const uploadDocument = async (docId: number) => {
    try {
      console.log('Starting document upload for document ID:', docId);
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        console.log('Selected file:', file);
        handleFieldUpdate('uploadedFile', file);
        Alert.alert('Success', `File "${file.name}" uploaded successfully`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      Alert.alert('Error', 'Failed to upload document');
    }
  };

  const handleCopiesChange = (text: string) => {
    const copies = parseInt(text) || 1;
    handleFieldUpdate('copies', Math.max(1, Math.min(100, copies)));
  };

  const getFieldError = (field: string): string | undefined => {
    const error = validationErrors.find(err => err.field === field);
    return error?.message;
  };

  const hasErrors = validationErrors.length > 0;

  return (
    <View style={[styles.card, hasErrors && styles.cardWithErrors]}>
      {/* Card Header */}
      <TouchableOpacity
        style={styles.cardHeader}
        onPress={() => setIsExpanded(!isExpanded)}
      >
        <View style={styles.headerLeft}>
          <Text style={styles.documentName}>{document.name}</Text>
          {hasErrors && (
            <Text style={styles.errorIndicator}>
              {validationErrors.length} error{validationErrors.length !== 1 ? 's' : ''}
            </Text>
          )}
        </View>
        <View style={styles.headerRight}>
          {canRemove && (
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => {
                console.log('Remove button pressed for document ID:', document.id);
                onRemove(document.id);
              }}
            >
              <Text style={styles.removeButtonText}>x</Text>
            </TouchableOpacity>
          )}
          <Text style={styles.expandIcon}>
            {isExpanded ? '▼' : '▶'}
          </Text>
        </View>
      </TouchableOpacity>

      {/* Card Content */}
      {isExpanded && (
        <View style={styles.cardContent}>
          {/* Document Name */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Document Name</Text>
            <TextInput
              style={[
                styles.textInput,
                getFieldError('name') && styles.inputError
              ]}
              value={document.name}
              onChangeText={(text) => handleFieldUpdate('name', text)}
              placeholder="Enter document name"
            />
            {getFieldError('name') && (
              <Text style={styles.fieldErrorText}>{getFieldError('name')}</Text>
            )}
          </View>

          {/* Paper Size */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Paper Size</Text>
            <View style={[getFieldError('size') && styles.dropdownError]}>
              <CustomDropdown
                options={PAPER_SIZES}
                selected={document.size}
                setSelected={(value: string) => handleFieldUpdate('size', value)}
                placeholder="Select paper size"
              />
            </View>
            {getFieldError('size') && (
              <Text style={styles.fieldErrorText}>{getFieldError('size')}</Text>
            )}
          </View>

          {/* Paper Texture */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Paper Texture</Text>
            <View style={[getFieldError('texture') && styles.dropdownError]}>
              <CustomDropdown
                options={PAPER_TEXTURES}
                selected={document.texture}
                setSelected={(value: string) => handleFieldUpdate('texture', value)}
                placeholder="Select paper texture"
              />
            </View>
            {getFieldError('texture') && (
              <Text style={styles.fieldErrorText}>{getFieldError('texture')}</Text>
            )}
          </View>

          {/* Color Mode */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Print Mode</Text>
            <View style={[getFieldError('colorMode') && styles.dropdownError]}>
              <CustomDropdown
                options={COLOR_MODES}
                selected={document.colorMode}
                setSelected={(value: string) => handleFieldUpdate('colorMode', value)}
                placeholder="Select print mode"
              />
            </View>
            {getFieldError('colorMode') && (
              <Text style={styles.fieldErrorText}>{getFieldError('colorMode')}</Text>
            )}
          </View>

          {/* Number of Copies */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Number of Copies</Text>
            <View style={styles.copiesContainer}>
              <TouchableOpacity
                style={styles.copiesButton}
                onPress={() => handleCopiesChange(String(Math.max(1, document.copies - 1)))}
              >
                <Text style={styles.copiesButtonText}>-</Text>
              </TouchableOpacity>
              <TextInput
                style={[
                  styles.copiesInput,
                  getFieldError('copies') && styles.inputError
                ]}
                value={String(document.copies)}
                onChangeText={handleCopiesChange}
                keyboardType="numeric"
                maxLength={3}
              />
              <TouchableOpacity
                style={styles.copiesButton}
                onPress={() => handleCopiesChange(String(Math.min(100, document.copies + 1)))}
              >
                <Text style={styles.copiesButtonText}>+</Text>
              </TouchableOpacity>
            </View>
            {getFieldError('copies') && (
              <Text style={styles.fieldErrorText}>{getFieldError('copies')}</Text>
            )}
          </View>

          {/* File Upload */}
          {!(document.uploadedFile && document.uploadedFile.mimeType?.startsWith('image/')) && (<TouchableOpacity
            style={[
              styles.uploadCard,
              document.uploadedFile && styles.uploadCardSuccess
            ]}
            onPress={() => uploadDocument(document.id)}
          >
            <Ionicons name="menu" size={20} style={styles.menuIcon} />
            <Ionicons
              name={document.uploadedFile ? "checkmark-circle" : "cloud-upload-outline"}
              size={40}
              color={document.uploadedFile ? "#4CAF50" : "#888"}
            />
            <Text style={styles.uploadText}>
              {document.uploadedFile ? document.uploadedFile.name : 'Upload File'}
            </Text>
          </TouchableOpacity>
          )}
          {/* Image Preview: show if file is an image */}
          {document.uploadedFile && document.uploadedFile.mimeType?.startsWith('image/') && (
            <Image
              source={{ uri: document.uploadedFile.uri }}
              style={styles.imagePreview}
              resizeMode="cover"
            />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    overflow: 'visible',
  },
  cardWithErrors: {
    borderColor: '#dc3545',
    borderWidth: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  documentName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  errorIndicator: {
    fontSize: 12,
    color: '#dc3545',
    fontWeight: '500',
  },
  removeButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 12,
  },
  removeButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  expandIcon: {
    fontSize: 16,
    color: '#666',
  },
  cardContent: {
    padding: 16,
    overflow: 'visible',
  },
  fieldContainer: {
    marginBottom: 20,
    zIndex: 1,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  inputError: {
    borderColor: '#dc3545',
    borderWidth: 2,
  },
  fieldErrorText: {
    color: '#dc3545',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  copiesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  copiesButton: {
    backgroundColor: '#000',
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  copiesButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  copiesInput: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    textAlign: 'center',
    marginHorizontal: 12,
    minWidth: 80,
  },
  uploadPlaceholder: {
    backgroundColor: '#f8f9fa',
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadPlaceholderText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
  },
  uploadSubtext: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  dropdownError: {
    borderWidth: 2,
    borderColor: '#dc3545',
    borderRadius: 12,
  },
  uploadCard: {
    width: width * 0.7,
    height: 120,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
    position: 'relative',
  },

  uploadCardSuccess: {
    borderColor: '#4CAF50',
    backgroundColor: '#f1f8e9',
  },
  menuIcon: {
    position: 'absolute',
    top: 8,
    left: 8,
    color: '#666',
  },
  uploadText: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  imagePreview: {
    marginTop: 12,
    width: width * 0.6,
    height: undefined,
    aspectRatio: 0.5,
    maxHeight: 400,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
});
