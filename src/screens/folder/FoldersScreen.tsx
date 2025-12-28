import React, { useRef, useEffect, useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Dimensions,
  TextInput,
  BackHandler,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchFolders, renameFolder, deleteFolder, createFolder, FolderItem, uploadFileToFolder } from '@prinkout/services/folderApi';
import * as DocumentPicker from 'expo-document-picker';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { createStackNavigator, StackNavigationProp } from '@react-navigation/stack';
import FilesScreen from './FilesScreen';
import ScreenLayout from '../../components/ScreenLayout';
import QuickPrint from '../../../quickprint';
import { AuthContext } from '../../context/AuthContext';

const { width } = Dimensions.get('window');

interface CollapsibleCardProps {
  title: string;
  date: string;
  id: string;
  onRename: (id: string, newTitle: string) => void;
  onDelete: (id: string) => void;
  children?: () => React.ReactNode;
}

export type FolderStackNavProps = {
  EditFile: { id: string; title?: string };
  FilesScreen: { id: string };
  FolderList: undefined;
}

const CollapsibleCard: React.FC<CollapsibleCardProps> = ({ id, title, date, onRename, onDelete, children }) => {
  const [expanded, setExpanded] = React.useState(false);
  const [editableTitle, setEditableTitle] = React.useState(title);
  const [isEditingTitle, setIsEditingTitle] = React.useState(false);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    setEditableTitle(title); // keep in sync with server
  }, [title]);

  useEffect(() => {
    if (isEditingTitle && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditingTitle]);

  return (
    <View style={styles.cardContainer}>
      <TouchableOpacity style={styles.cardHeader} onPress={() => setExpanded((prev) => !prev)} activeOpacity={0.8}>
        {isEditingTitle && expanded ? (
          <TextInput
            ref={inputRef}
            style={styles.cardTitle}
            value={editableTitle}
            onChangeText={setEditableTitle}
            onBlur={() => {
              setIsEditingTitle(false);
              if (editableTitle !== title) onRename(id, editableTitle);
            }}
            editable={true}
            selectTextOnFocus={true}
            underlineColorAndroid="transparent"
          />
        ) : (
          expanded ? (
            <TouchableOpacity onPress={() => setIsEditingTitle(true)} activeOpacity={0.7}>
              <Text style={styles.cardTitle}>{editableTitle}</Text>
            </TouchableOpacity>
          ) : <Text style={styles.cardTitle}>{editableTitle}</Text>
        )}
        <View style={styles.cardRight}>
          <Text style={styles.cardDate}>{date}</Text>
          <View>
            <Ionicons
              name={expanded ? 'chevron-up' : 'chevron-down'}
              size={20}
              color="#333"
            />
          </View>
        </View>
      </TouchableOpacity>
      {expanded && children && (
        <View>
          {children()}
        </View>
      )}
    </View>
  );
};

const Stack = createStackNavigator();

const FolderListScreen: React.FC = () => {
  const queryClient = useQueryClient();
  const navigation = useNavigation<StackNavigationProp<FolderStackNavProps>>();
  const { user } = useContext(AuthContext);
  const { data: folders = [], isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['folders', user?.userId],
    queryFn: () => user ? fetchFolders(user.userId) : Promise.resolve([]),
    enabled: !!user,
  });

  const renameMutation = useMutation({
    mutationFn: renameFolder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['folders'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteFolder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['folders'] }),
  });

  const createFolderMutation = useMutation({
    mutationFn: ({ folderName, userId }: { folderName: string; userId: string }) => createFolder(folderName, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['folders'] }),
  });

  const handleRename = (id: string, newTitle: string) => {
    renameMutation.mutate({ id, title: newTitle });
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const handleCreateFolder = () => {
    if (!user) return;
    const defaultTitle = `New Folder ${new Date().toLocaleDateString()}`;
    createFolderMutation.mutate({ folderName: defaultTitle, userId: user.userId });
  };

  const handleUpload = async () => {
    try {
      if (!user) throw new Error('User not found');
      if (!folders.length) throw new Error('No folder selected');
      // For demo, upload to the first folder in the list
      const folderId = folders[0].id;
      await uploadFileToFolder(folderId, user.userId);
      alert('File uploaded and added to folder!');
      refetch();
    } catch (err: any) {
      alert('Upload failed: ' + (err.message || err));
    }
  };

  const renderCard = ({ item }: { item: FolderItem }) => (
    <CollapsibleCard
      key={item.id}
      id={item.id}
      title={item.title}
      date={item.date}
      onRename={handleRename}
      onDelete={handleDelete}
    >
      {() => (
        <View style={styles.optionsContainer}>
          <TouchableOpacity
            style={styles.option}
            onPress={async () => {
              try {
                if (!user) throw new Error('User not found');
                await uploadFileToFolder(item.id, user.userId);
                alert('File uploaded and added to folder!');
                refetch();
              } catch (err: any) {
                alert('Upload failed: ' + (err.message || err));
              }
            }}
          >
            <Ionicons name="cloud-upload-outline" size={24} color="#333" />
            <Text style={styles.optionText}>Upload</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.option}
            onPress={() => navigation.navigate('FilesScreen', { id: item.id })}  
          >
            <Ionicons name="cloud-download-outline" size={24} color="#333" />
            <Text style={styles.optionText}>Download</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.option}>
            <Ionicons name="print-outline" size={24} color="#333" />
            <Text style={styles.optionText}>Print</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.option}>
            <Ionicons name="share-outline" size={24} color="#333" />
            <Text style={styles.optionText}>Share</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.option} onPress={() => handleDelete(item.id)}>
            <Ionicons name="trash-outline" size={24} color="#333" />
            <Text style={styles.optionText}>Delete</Text>
          </TouchableOpacity>
        </View>
      )}
    </CollapsibleCard>
  );

  const renderFooter = () => (
    <TouchableOpacity
      style={styles.addButton}
      onPress={handleCreateFolder}
      activeOpacity={0.7}
    >
      <View style={styles.addButtonCircle}>
        <Ionicons name="add" size={32} color="#bebebe" />
      </View>
    </TouchableOpacity>
  );

  return (
    <>
      {isLoading ? (
        <Text style={{ textAlign: 'center', marginTop: 40 }}>Loading...</Text>
      ) : isError ? (
        <Text style={{ textAlign: 'center', marginTop: 40, color: 'red' }}>Failed to load folders.</Text>
      ) : (
        <FlatList
          style={styles.content}
          data={folders}
          renderItem={renderCard}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={renderFooter}
          refreshing={isFetching && !isLoading}
          onRefresh={async () => { await refetch(); }}
        />
      )}
    </>
  );
};

const FoldersScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigationProp<FolderStackNavProps>>();
  const [currentScreen, setCurrentScreen] = useState<'FolderList' | 'FilesScreen' | 'EditFile'>('FolderList');

  // Header content with dynamic title
  const getHeaderTitle = () => {
    switch (currentScreen) {
      case 'EditFile':
        return 'Edit';
      case 'FilesScreen':
        return 'Files';
      default:
        return 'Personal Folder';
    }
  };

  const header = (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        {currentScreen !== 'FolderList' && (
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => {
              if ( navigation.canGoBack() )
                navigation.goBack();
              else
                BackHandler.exitApp();
            }}
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
        )}
      </View>
      <Text style={styles.headerTitle}>{getHeaderTitle()}</Text>
      <View style={styles.headerIcons}>
        <TouchableOpacity style={styles.iconButton}>
          <Ionicons name="calendar-outline" size={24} color="#333" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton}>
          <Ionicons name="search-outline" size={24} color="#333" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <ScreenLayout header={header}>
      <View style={{ flex: 1 }}>
        <Stack.Navigator 
          screenOptions={{ headerShown: false, cardStyle: { backgroundColor: '#bebebe' } }}
          screenListeners={{
            focus: (e) => {
              const routeName = e.target?.split('-')[0];
              if (routeName === 'EditFile') {
                setCurrentScreen('EditFile');
              } else if (routeName === 'FilesScreen') {
                setCurrentScreen('FilesScreen');
              } else {
                setCurrentScreen('FolderList');
              }
            },
          }}
        >
          <Stack.Screen name="FolderList" component={FolderListScreen} />
          <Stack.Screen name="FilesScreen" component={FilesScreen} />
          <Stack.Screen name="EditFile" component={QuickPrint} />
        </Stack.Navigator>
      </View>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#bebebe',
  },
  container: {
    flex: 1,
    backgroundColor: '#bebebe',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#bebebe',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'semibold',
    color: '#000',
    flex: 1,
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 80,
    justifyContent: 'flex-end',
  },
  iconButton: {
    marginLeft: 16,
    padding: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    backgroundColor: '#bebebe',
  },
  cardContainer: {
    minWidth: '95%',
    maxWidth: '95%',
    alignSelf: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#b6b6b6',
    paddingVertical: 24,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f2f2f3',
    borderRadius: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  cardRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardDate: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
  },
  optionsContainer: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  option: {
    alignItems: 'center',
    marginVertical: 0,
  },
  optionText: {
    marginTop: 4,
    fontSize: 12,
    color: '#333',
  },
  addButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  addButtonCircle: {
    backgroundColor: '#fff',
    borderRadius: 24,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  backButton: {
    padding: 4,
    marginRight: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default FoldersScreen;
