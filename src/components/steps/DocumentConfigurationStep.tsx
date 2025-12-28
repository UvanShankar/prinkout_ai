import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useQuickPrint, EnhancedDocument } from '../../context/QuickPrintContext';
import { DocumentCard } from '../DocumentCard';
import { ValidationError } from '../../utils/validation';

export default function DocumentConfigurationStep() {
  const {
    state,
    updateDocuments,
    validateAndProceed,
    getDocumentValidationErrors,
    clearValidationErrors,
    showFeedback
  } = useQuickPrint();

  const [localDocuments, setLocalDocuments] = useState<EnhancedDocument[]>(state.documents);

  // useEffect(() => {
  //   clearValidationErrors();
  // }, []);

  // Sync local state with context state
  useEffect(() => {
    setLocalDocuments(state.documents);
  }, [state.documents]);

  const handleDocumentUpdate = (updatedDocument: EnhancedDocument) => {
    console.log(`Updating document ${updatedDocument.id}`);
    const updatedDocuments = localDocuments.map(doc =>
      doc.id === updatedDocument.id ? updatedDocument : doc
    );
    console.log(`Updated documents:`, updatedDocuments);
    setLocalDocuments(updatedDocuments);
    console.log('Calling updateDocuments with:', updatedDocuments);
    updateDocuments(updatedDocuments);
  };

  const handleAddDocument = () => {
    const newId = Math.max(...localDocuments.map(d => d.id)) + 1;
    const newDocument: EnhancedDocument = {
      id: newId,
      name: `Document ${newId}`,
      expanded: true,
      size: '',
      texture: '',
      copies: 1,
      colorMode: 'color',
      editingOptions: {
        rotation: 0,
        flip: 'none',
        brightness: 0,
        contrast: 0,
      }
    };

    const updatedDocuments = [...localDocuments, newDocument];
    setLocalDocuments(updatedDocuments);
    updateDocuments(updatedDocuments);
    showFeedback('success', `Added ${newDocument.name}`);
  };

  const handleRemoveDocument = (documentId: number) => {
    if (localDocuments.length <= 1) {
      Alert.alert('Cannot Remove', 'At least one document is required for printing.');
      return;
    }
    const documentToRemove = localDocuments.find(doc => doc.id === documentId);
    if (!documentToRemove) {
      showFeedback('error', 'Document not found');
      return;
    }
    const updatedDocuments = localDocuments.filter(doc => doc.id !== documentId);
    setLocalDocuments(updatedDocuments);
    updateDocuments(updatedDocuments);
    showFeedback('info', `Removed ${documentToRemove.name}`);
  };

  const handleContinue = () => {
    const success = validateAndProceed('document_edit');
    if (!success) {
      // Validation failed, errors are already displayed via context
      return;
    }
  };

  const getGeneralErrors = (): ValidationError[] => {
    return state.validationErrors.filter(error => !error.documentId);
  };

  const generalErrors = getGeneralErrors();

  return (
    <View style={styles.container}>

      {/* General validation errors */}
      {generalErrors.length > 0 && (
        <View style={styles.errorContainer}>
          {generalErrors.map((error, index) => (
            <Text key={index} style={styles.errorText}>
              {error.message}
            </Text>
          ))}
        </View>
      )}

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
      >
        {/* Document Cards */}
        {localDocuments.map((document) => (
          <DocumentCard
            key={document.id}
            document={document}
            onUpdate={handleDocumentUpdate}
            onRemove={handleRemoveDocument}
            validationErrors={getDocumentValidationErrors(document.id)}
            canRemove={localDocuments.length > 1}
          />
        ))}

        {/* Add Document Button */}
        <View style={styles.addDocumentContainer}>
          <TouchableOpacity style={styles.addDocumentButton} onPress={handleAddDocument}>
            <Text style={styles.addDocumentText}>+</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.continueButton}
          onPress={handleContinue}
        >
          <Text style={styles.continueButtonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  errorContainer: {
    backgroundColor: '#f8d7da',
    borderColor: '#dc3545',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: '#721c24',
    fontSize: 14,
    marginBottom: 4,
  },
  content: {
    flex: 1,
    marginBottom: 16,
  },
  addDocumentContainer: {
    alignItems: 'center',
  },
  addDocumentButton: {
    backgroundColor: '#333',
    width: 50,
    height: 50,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addDocumentText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#fff',
  },
  instructionsContainer: {
    backgroundColor: '#e7f3ff',
    borderLeftWidth: 4,
    borderLeftColor: '#007bff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#004085',
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 14,
    color: '#004085',
    marginBottom: 4,
    paddingLeft: 8,
  },
  buttonContainer: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  continueButton: {
    backgroundColor: '#000',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});