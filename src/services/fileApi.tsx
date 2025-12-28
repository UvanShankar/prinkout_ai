import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const BASE_URL = 'https://prinkoutfrontend-8u3b.onrender.com';

export interface FileItem {
  fileId: string;
  folderId: string;
  fileName: string;
  fileType: string;
  uploadedAt: string;
  uploadedBy: string;
}

export const getFiles = async (folderId: string): Promise<FileItem[]> => {
  const res = await fetch(`${BASE_URL}/api/v1/folders/${folderId}/files`, {
    credentials: 'include',
  });
  if (!res.ok) throw new Error('Failed to fetch files');
  const json = await res.json();
  return json.data || [];
};

export const deleteFile = async ({ folderId, fileId }: { folderId: string, fileId: string }) => {
  const res = await fetch(`${BASE_URL}/folders/${folderId}/files/${fileId}/`, { method: 'DELETE', credentials: 'include' });
  if (!res.ok) throw new Error('Failed to delete file');
  return true;
};

export const getPresignedUploadUrl = async (fileType: string) => {
  const res = await fetch(`${BASE_URL}/api/v1/files/getPresignedUploadUrl`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileType }),
    credentials:  'include'
  });
  if (!res.ok) throw new Error('Failed to get presigned upload URL');
  const json = await res.json();
  return json.data;
};

export const uploadFileToS3 = async (uploadUrl: string, file: any, mimeType: string) => {
  const proxyUrl = `${BASE_URL}/api/v1/files/proxy?url=${encodeURIComponent(uploadUrl)}`;
  const res = await fetch(proxyUrl, {
    method: 'PUT',
    headers: { 'Content-Type': mimeType },
    body: file,
    credentials:  'include'
  });
  if (!res.ok) throw new Error('Failed to upload file to S3');
  return true;
};

export const addFileToFolder = async (folderId: string, fileId: string, fileUrl: string, userId: string) => {
  const res = await fetch(`${BASE_URL}/api/v1/folders/${folderId}/files`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileId, fileUrl, userId }),
    credentials:  'include'
  });
  if (!res.ok) throw new Error('Failed to add file to folder');
  return res.json();
};

export const getDownloadUrl = async (fileId: string): Promise<string> => {
  const res = await fetch(`${BASE_URL}/api/v1/files/${fileId}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  if (!res.ok) throw new Error('Failed to get download URL');
  const json = await res.json();
  return json.data.url;
};

export const downloadAndShareFile = async (fileId: string): Promise<void> => {
  const s3Url = await getDownloadUrl(fileId);
  const proxyUrl = `${BASE_URL}/api/v1/files/proxy?url=${encodeURIComponent(s3Url)}`;
  const fileUri = FileSystem.cacheDirectory + fileId;
  const downloadRes = await FileSystem.downloadAsync(proxyUrl, fileUri, {});
  await Sharing.shareAsync(downloadRes.uri);
};