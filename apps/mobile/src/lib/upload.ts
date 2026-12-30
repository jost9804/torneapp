import { File } from 'expo-file-system';

/**
 * A local file as a multipart part. Expo's fetch rejects React Native's
 * `{ uri, name, type }` parts, so on devices the part hands over the file's bytes.
 */
export function filePart(uri: string, name: string, type: string) {
  const file = new File(uri);
  return {
    name,
    type,
    bytes: async () => new Uint8Array(await file.arrayBuffer()),
  } as unknown as Blob;
}
