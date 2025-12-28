// src/screens/EditScreen.tsx
import React, { useState } from "react";
import { View, Image, TouchableOpacity, StyleSheet, Text, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRoute, useNavigation } from "@react-navigation/native";

export default function EditScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { doc } = route.params; // selected document

  // keep track of edit history (stack of states)
  const [history, setHistory] = useState([{ ...doc }]);
  const [currentStep, setCurrentStep] = useState(0);
  const currentDoc = history[currentStep];

  // push a new state into history
  const applyEdit = (newDoc: any) => {
    const updated = [...history.slice(0, currentStep + 1), newDoc];
    setHistory(updated);
    setCurrentStep(updated.length - 1);
  };

  // Undo/Redo
  const handleUndo = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
    else Alert.alert("Info", "No previous step");
  };
  const handleRedo = () => {
    if (currentStep < history.length - 1) setCurrentStep(currentStep + 1);
    else Alert.alert("Info", "No forward step");
  };

  // Actions
  const handleRotate = () => {
    const newRotation = (currentDoc.rotation || 0) + 90;
    applyEdit({ ...currentDoc, rotation: newRotation });
  };

  const handleShrink = () => {
    const newScale = (currentDoc.scale || 1) * 0.9;
    applyEdit({ ...currentDoc, scale: newScale });
  };

const handleCrop = () => {
  if (!currentDoc.uploadedFile?.uri) {
    Alert.alert("Error", "No image to crop");
    return;
  }

//   ImagePicker.openCropper({
//     path: currentDoc.uploadedFile.uri,
//     width: 300, // desired width
//     height: 400, // desired height
//     cropping: true,
//     cropperToolbarTitle: "Crop Image",
//     mediaType: "photo", // ✅ required for TypeScript
//   })
//     .then((image) => {
//       // Update the document with the cropped image
//       applyEdit({
//         ...currentDoc,
//         uploadedFile: {
//           ...currentDoc.uploadedFile,
//           uri: image.path,
//         },
//       });
//     })
//     .catch((err) => {
//       if (err.code !== "E_PICKER_CANCELLED") {
//         console.log("Crop Error:", err);
//         Alert.alert("Error", "Failed to crop image");
//       }
//     });
};


  const handleDelete = () => {
    Alert.alert("Delete", "Document deleted");
    navigation.goBack();
  };

  const handleToggleBW = () => {
    applyEdit({ ...currentDoc, bw: !currentDoc.bw });
  };

  const handleMenu = () => {
    Alert.alert("Menu", "Show extra actions here");
  };

  const handleDone = () => {
    navigation.navigate("QuickPrint", { goToShops: true, editedDoc: currentDoc });
  };

  return (
    <View style={styles.container}>
      {/* Top Controls */}
      <View style={styles.topRow}>
        <TouchableOpacity onPress={handleUndo} style={styles.iconBtn}>
          <Ionicons name="arrow-undo" size={22} color="#333" />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleRedo} style={styles.iconBtn}>
          <Ionicons name="arrow-redo" size={22} color="#333" />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleToggleBW} style={styles.iconBtn}>
          <Ionicons name={currentDoc.bw ? "contrast" : "color-palette"} size={22} color="#333" />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleMenu} style={styles.iconBtn}>
          <Ionicons name="ellipsis-vertical" size={22} color="#333" />
        </TouchableOpacity>
      </View>

      {/* Image Preview */}
      {currentDoc?.uploadedFile?.uri ? (
        <Image
          source={{ uri: currentDoc.uploadedFile.uri }}
          style={[
            styles.image,
            {
              transform: [
                { rotate: `${currentDoc.rotation || 0}deg` },
                { scale: currentDoc.scale || 1 },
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

      {/* Done button */}
      <View style={styles.doneRow}>
        <TouchableOpacity onPress={handleDone} style={styles.doneBtn}>
          <Text style={styles.doneText}>Done</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    padding: 12,
    backgroundColor: "#fff",
  },
  iconBtn: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
  },

  image: {
    flex: 1,
    width: "100%",
    marginTop: 20,
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    padding: 16,
    backgroundColor: "#fff",
  },
  actionBtn: {
    padding: 12,
    borderRadius: 30,
    backgroundColor: "#f8f8f8",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },

  doneRow: {
    padding: 16,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  doneBtn: {
    backgroundColor: "#4CAF50",
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  doneText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
});
