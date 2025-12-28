// src/screens/DocumentEditingStep.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import { useQuickPrint } from '../../context/QuickPrintContext';
import { ValidationDisplay } from '../ValidationDisplay';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation } from "@react-navigation/native";

export default function DocumentEditingStep() {
  const { state, validateAndProceed, getDocumentValidationErrors } = useQuickPrint();
  const route = useRoute<any>();
  const navigation = useNavigation<any>();

  // Select the first document by default (if there are multiple, we can add selection later)
  const selectedDoc = state.documents && state.documents.length > 0 ? state.documents[0] : null;

  // keep track of edit history (stack of states) for the selected document
  const [history, setHistory] = useState<any[]>(selectedDoc ? [{ ...selectedDoc }] : []);
  const [currentStep, setCurrentStep] = useState(0);

  // When selectedDoc changes (documents updated in context), re-init history
  useEffect(() => {
    if (selectedDoc) {
      setHistory([{ ...selectedDoc }]);
      setCurrentStep(0);
    } else {
      setHistory([]);
      setCurrentStep(0);
    }
  }, [selectedDoc?.id]);

  const currentDoc = history[currentStep] ?? selectedDoc;

  // push a new state into history
  const applyEdit = (newDoc: any) => {
    const updated = [...history.slice(0, currentStep + 1), newDoc];
    setHistory(updated);
    setCurrentStep(updated.length - 1);
  };

  const handleContinue = () => {
    const success = validateAndProceed('shop_selection');
    if (!success) {
      // Validation failed; errors are displayed via context
      return;
    }
  };

  const handleBack = () => {
    validateAndProceed('document_config');
  };

  const handleDelete = () => {
    Alert.alert('Delete', 'Document deleted');
    // if you want to actually remove it from context, call updateDocuments from context
    // navigation.goBack();
  };

  const handleToggleBW = () => {
    if (!currentDoc) {
      Alert.alert('Error', 'No document to edit');
      return;
    }
    applyEdit({ ...currentDoc, bw: !currentDoc.bw });
  };

  const handleMenu = () => {
    Alert.alert('Menu', 'Show extra actions here');
  };

  // Undo/Redo
  const handleUndo = () => {
    if (currentStep > 0) setCurrentStep((s) => s - 1);
    else Alert.alert('Info', 'No previous step');
  };
  const handleRedo = () => {
    if (currentStep < history.length - 1) setCurrentStep((s) => s + 1);
    else Alert.alert('Info', 'No forward step');
  };

  const handleDone = () => {
    // If you want to persist the edited doc back to context you should call updateDocuments(...) from context.
    // For now we navigate back similar to your earlier flow and pass edited doc in params.
    navigation.navigate('QuickPrint', { goToShops: true, editedDoc: currentDoc });
  };

  // Actions
  const handleRotate = () => {
    if (!currentDoc) {
      Alert.alert('Error', 'No document to rotate');
      return;
    }
    const newRotation = ((currentDoc.rotation ?? 0) + 90) % 360;
    applyEdit({ ...currentDoc, rotation: newRotation });
  };

  const handleShrink = () => {
    if (!currentDoc) {
      Alert.alert('Error', 'No document to shrink');
      return;
    }
    const newScale = (currentDoc.scale ?? 1) * 0.9;
    applyEdit({ ...currentDoc, scale: newScale });
  };

  const handleCrop = () => {
    if (!currentDoc?.uploadedFile?.uri) {
      Alert.alert('Error', 'No image to crop');
      return;
    }
    // Integrate your cropper here (react-native-image-crop-picker / expo-image-manipulator, etc.)
    // Example (pseudocode):
    // ImagePicker.openCropper({ path: currentDoc.uploadedFile.uri, width: 300, height: 400 })
    //   .then(image => applyEdit({ ...currentDoc, uploadedFile: { ...currentDoc.uploadedFile, uri: image.path } }))
    //   .catch(err => { if (err.code !== 'E_PICKER_CANCELLED') Alert.alert('Error', 'Crop failed') })
    Alert.alert('Crop', 'Crop is not yet integrated. Add your cropper here.');
  };

  const getGeneralErrors = () => {
    return state.validationErrors.filter((error) => !error.documentId);
  };

  const generalErrors = getGeneralErrors();

  return (
    <View style={styles.container}>
      {/* General validation errors */}
      {generalErrors.length > 0 && (
        <ValidationDisplay
          errors={generalErrors}
          title="Please fix the following issues before proceeding:"
        />
      )}

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Document List with Editing Options */}
        {state.documents.map((document) => {
          const documentErrors = getDocumentValidationErrors(document.id) ?? [];

          // For UI we show the currently edited doc (if it's the selected one), otherwise show the doc data
          const showingDoc = selectedDoc && document.id === selectedDoc.id ? currentDoc ?? document : document;

          return (
            <View key={document.id} style={styles.documentCard}>
              <Text style={styles.documentName}>{document.name}</Text>

              {/* Document-specific validation errors */}
              {documentErrors.length > 0 && (
                <ValidationDisplay
                  errors={documentErrors}
                  title={`Issues with ${document.name}:`}
                  style={styles.documentErrorContainer}
                />
              )}

              <View style={styles.innerContainer}>
                {/* Top Controls */}
                <View style={styles.topRow}>
                  <TouchableOpacity onPress={handleUndo} style={styles.iconBtn}>
                    <Ionicons name="arrow-undo" size={22} color="#333" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleRedo} style={styles.iconBtn}>
                    <Ionicons name="arrow-redo" size={22} color="#333" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleToggleBW} style={styles.iconBtn}>
                    <Ionicons
                      name={currentDoc?.bw ? 'contrast' : 'color-palette'}
                      size={22}
                      color="#333"
                    />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleMenu} style={styles.iconBtn}>
                    <Ionicons name="ellipsis-vertical" size={22} color="#333" />
                  </TouchableOpacity>
                </View>

                {/* Image Preview */}
                {showingDoc?.uploadedFile?.uri ? (
                  <Image
                    source={{ uri: showingDoc.uploadedFile.uri }}
                    style={[
                      styles.image,
                      {
                        transform: [
                          { rotate: `${showingDoc.rotation ?? 0}deg` },
                          { scale: showingDoc.scale ?? 1 },
                        ],
                      },
                    ]}
                    resizeMode="contain"
                  />
                ) : (
                  <View style={styles.placeholder}>
                    <Ionicons name="cloud-upload-outline" size={40} color="#888" />
                    <Text>No Image</Text>
                  </View>
                )}

                {/* Bottom Actions */}
                <View style={styles.bottomRow}>
                  <TouchableOpacity style={styles.actionBtn} onPress={handleRotate}>
                    <Ionicons name="refresh" size={22} color="#333" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionBtn} onPress={handleCrop}>
                    <Ionicons name="crop" size={22} color="#333" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionBtn} onPress={handleShrink}>
                    <Ionicons name="resize" size={22} color="#333" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionBtn} onPress={handleDelete}>
                    <Ionicons name="trash" size={22} color="red" />
                  </TouchableOpacity>
                </View>


              </View>



              <View style={styles.documentInfo}>
                <Text style={styles.infoText}>
                  Size: {document.size || 'Not selected'} | Texture: {document.texture || 'Not selected'} | Copies:{' '}
                  {document.copies ?? 1}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.continueButton, !state.isStepValid && styles.continueButtonDisabled]}
          onPress={handleContinue}
        >
          <Text style={styles.continueButtonText}>{state.documents.length > 0 ? 'Continue' : 'Skip Editing'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  content: { flex: 1, marginBottom: 16 },
  documentCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  documentName: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 12 },
  documentErrorContainer: { marginBottom: 12 },
  editingTools: { marginBottom: 16 },
  toolsTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 12 },
  toolsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  toolButton: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    width: '30%',
    marginBottom: 8,
  },
  toolIcon: { fontSize: 20, marginBottom: 4 },
  toolText: { fontSize: 12, color: '#666', textAlign: 'center' },
  documentInfo: { backgroundColor: '#f8f9fa', padding: 12, borderRadius: 8, borderLeftWidth: 4, borderLeftColor: '#007bff' },
  infoText: { fontSize: 14, color: '#495057' },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    padding: 12,
    backgroundColor: '#fff',
  },
  iconBtn: { padding: 8, borderRadius: 20, backgroundColor: '#f0f0f0' },
  innerContainer: { marginBottom: 12 },
  image: { flex: 1, width: '100%', marginTop: 20, height: 260, borderRadius: 8 },
  placeholder: { height: 260, alignItems: 'center', justifyContent: 'center' },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-evenly', padding: 16, backgroundColor: '#fff' },
  actionBtn: {
    padding: 12,
    borderRadius: 30,
    backgroundColor: '#f8f8f8',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  doneRow: { padding: 16, backgroundColor: '#fff', alignItems: 'center' },
  doneBtn: { backgroundColor: '#4CAF50', paddingVertical: 12, paddingHorizontal: 32, borderRadius: 8 },
  doneText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  buttonContainer: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 16, borderTopWidth: 1, borderTopColor: '#eee' },
  backButton: { backgroundColor: '#6c757d', padding: 16, borderRadius: 12, flex: 0.45, alignItems: 'center' },
  backButtonText: { color: '#fff', fontSize: 16, fontWeight: '500' },
  continueButton: { backgroundColor: '#000', padding: 16, borderRadius: 12, flex: 0.45, alignItems: 'center' },
  continueButtonDisabled: { backgroundColor: '#ccc' },
  continueButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
