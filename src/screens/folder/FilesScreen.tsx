import React from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, Linking } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getFiles, FileItem, deleteFile, getPresignedUploadUrl, uploadFileToS3, addFileToFolder, downloadAndShareFile } from '@prinkout/services/fileApi';
import ScreenLayout from '../../components/ScreenLayout';
import { FolderStackNavProps } from './FoldersScreen';
import { StackNavigationProp } from '@react-navigation/stack/lib/typescript/src';
import * as DocumentPicker from 'expo-document-picker';
import { AuthContext } from '../../context/AuthContext';

const actions = [
  { icon: 'create-outline', label: 'Edit', navigateTo: '' },
  { icon: 'swap-horizontal-outline', label: 'Move' },
  { icon: 'archive-outline', label: 'Compress' },
  { icon: 'share-outline', label: 'Share' },
  { icon: 'cloud-download-outline', label: 'Download' },
  { icon: 'trash-outline', label: 'Delete' },
];

const FilesScreen: React.FC = () => {
  const route = useRoute<RouteProp<FolderStackNavProps, 'FilesScreen'>>();
  const navigation = useNavigation<StackNavigationProp<FolderStackNavProps>>();
  const { id: folderId } = route.params;
  const queryClient = useQueryClient();
  const { user } = React.useContext(AuthContext);

  // Fetch files
  const { data: files = [], isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ['files', folderId],
    queryFn: () => getFiles(folderId),
  });

  // Delete file mutation
  const deleteMutation = useMutation({
    mutationFn: (fileId: string) => deleteFile({ folderId, fileId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['files', folderId] }),
  });

  // Upload file mutation
  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('User not found');
      const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf' });
      if (result.canceled || !result.assets || result.assets.length === 0) return;
      const fileAsset = result.assets[0];
      const fileType = 'PDF';
      const presigned = await getPresignedUploadUrl(fileType);
      const fileUri = fileAsset.uri;
      const fileId = presigned.fileId;
      const uploadUrl = presigned.uploadUrl;
      // Fetch file as blob
      const response = await fetch(fileUri);
      const fileBlob = await response.blob();
      await uploadFileToS3(uploadUrl, fileBlob, fileAsset.mimeType || 'application/pdf');
      await addFileToFolder(folderId, fileId, uploadUrl.split('?')[0], user.userId);
    },
    onSuccess: () => {
      alert('File uploaded and added to folder!');
      refetch();
    },
    onError: (err: any) => {
      alert('Upload failed: ' + (err.message || err));
    }
  });

  // Download file mutation
  const downloadMutation = useMutation({
    mutationFn: (fileId: string) => downloadAndShareFile(fileId),
    onSuccess: (uri) => {
      alert('File saved to: ' + uri);
      // Optionally, open the file here
    },
    onError: (err: any) => {
      alert('Download failed: ' + (err.message || err));
    }
  });

  const handleDelete = (fileId: string) => {
    deleteMutation.mutate(fileId);
  };

  const handleUpload = () => {
    uploadMutation.mutate();
  };

  const handleDownload = (fileId: string) => {
    downloadMutation.mutate(fileId);
  };

  const renderDocument = ({ item }: { item: FileItem }) => (
    <View style={styles.docCard}>
      <Image source={require('../../../assets/icon.png')} style={styles.docPreview} />
      <View style={styles.docInfo}>
        <Text style={styles.docName}>{item.fileName || 'Untitled'}</Text>
        <Text style={styles.docDate}>{item.uploadedAt ? new Date(item.uploadedAt).toLocaleString() : ''}</Text>
      </View>
      <View style={styles.docActions}>
        {actions.map(action => (
          <TouchableOpacity
            key={action.label}
            style={styles.docActionBtn}
            onPress={
              action.label === 'Delete'
                ? () => handleDelete(item.fileId)
                : action.label === 'Edit'
                  ? () => navigation.navigate('EditFile', { id: item.fileId })
                  : action.label === 'Download'
                    ? () => handleDownload(item.fileId)
                    : undefined
            }
          >
            <Text style={styles.docActionLabel}>{action.label}</Text>
            <Ionicons name={action.icon as any} size={16} color="#333" />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  let content = null;
  if (isLoading) {
    content = (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  } else if (isError) {
    content = (
      <View style={styles.container}>
        <Text style={{ color: 'red' }}>Failed to load documents.</Text>
      </View>
    );
  } else {
    content = (
      <FlatList
        style={styles.container}
        contentContainerStyle={styles.listContent}
        data={files}
        renderItem={renderDocument}
        keyExtractor={item => item.fileId}
        refreshing={isFetching && !isLoading}
        onRefresh={async () => { await refetch(); }}
      />
    );
  }

  return (
    <ScreenLayout>
      {content}
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f3',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    margin: 8,
    marginBottom: 0,
    borderColor: '#999',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  docCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    padding: 12,
    borderBottomColor: '#e5e5e5',
    borderBottomWidth: 2
  },
  docPreview: {
    width: 60,
    height: '100%',
    borderRadius: 8,
    backgroundColor: '#fff',
    marginRight: 16,
  },
  docInfo: {
    flex: 1,
    justifyContent: 'center',
    borderRightColor: '#777',
    borderRightWidth: 2,
    paddingVertical: 24
  },
  docName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#222',
    marginBottom: 4,
  },
  docDate: {
    fontSize: 13,
    color: '#888',
  },
  docActions: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginLeft: 12,
  },
  docActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    flex: 1,
    minWidth: 100,
  },
  docActionLabel: {
    fontSize: 13,
    color: '#333',
    marginRight: 6,
  },
  listContent: {
    padding: 16,
  },
});

export default FilesScreen; 