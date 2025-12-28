const BASE_URL = 'https://prinkoutfrontend-8u3b.onrender.com';

import { getPresignedUploadUrl, uploadFileToS3, addFileToFolder } from './fileApi';
import * as DocumentPicker from 'expo-document-picker';

export interface FolderItem {
  id: string;
  title: string;
  date: string;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear()).slice(-2);
  return `${day}/${month}/${year}`;
}

export const fetchFolders = async (userId: string): Promise<FolderItem[]> => {
  const res = await fetch(`${BASE_URL}/api/v1/folders/user/${userId}`);
  if (res.status === 404) return [];
  if (!res.ok) throw new Error('Failed to fetch folders');
  const json = await res.json();
  return (json.data || []).map((folder: any) => ({
    id: folder.folderId,
    title: folder.folderName,
    date: formatDate(folder.createdAt),
  }));
};

export const createFolder = async (folderName: string, userId: string): Promise<FolderItem> => {
  const res = await fetch(`${BASE_URL}/api/v1/folders/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ folderName, userId }),
  });
  if (!res.ok) throw new Error('Failed to create folder');
  const json = await res.json();
  const folder = Array.isArray(json.data) ? json.data[0] : json.data;
  return {
    id: folder.folderId,
    title: folder.folderName,
    date: formatDate(folder.createdAt),
  };
};

export const renameFolder = async ({ id, title }: { id: string; title: string }) => {
  const res = await fetch(`${BASE_URL}/folders/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error('Failed to rename folder');
  return res.json();
};

export const deleteFolder = async (id: string) => {
  const res = await fetch(`${BASE_URL}/folders/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete folder');
  return true;
};

export const uploadFileToFolder = async (folderId: string, userId: string) => {
  // 1. Pick a file
  const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf' });
  if (result.canceled || !result.assets || result.assets.length === 0) throw new Error('No file selected');
  const fileAsset = result.assets[0];
  const fileType = 'PDF';
  // 2. Get presigned URL
  const presigned = await getPresignedUploadUrl(fileType);
  const fileUri = fileAsset.uri;
  const fileId = presigned.fileId;
  const uploadUrl = presigned.uploadUrl;
  // 3. Register file in backend
  await addFileToFolder(folderId, fileId, uploadUrl.split('?')[0], userId);
  // 4. Fetch file as blob
  const response = await fetch(fileUri);
  const fileBlob = await response.blob();
  // 5. Upload to S3
  await uploadFileToS3(uploadUrl, fileBlob, fileAsset.mimeType || 'application/pdf');
}; 