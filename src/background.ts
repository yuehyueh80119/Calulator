import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

/**
 * Player background photos. The picked photo is copied into the app's document folder and only
 * its file name is saved: the folder's absolute path can change when iOS updates the app.
 * Nothing leaves the device.
 */

/** Opens the system photo picker (no permission prompt needed) and keeps a copy. Returns the file name, or null if cancelled. */
export async function pickBackground(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.8,
    shouldDownloadFromNetwork: true,
  });
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return null;
  const source = new File(asset.uri);
  // A new name each time, so the Image component never shows a cached older photo.
  const name = `background-${Date.now()}${source.extension || '.jpg'}`;
  source.copySync(new File(Paths.document, name));
  return name;
}

export function backgroundUri(name: string): string {
  return new File(Paths.document, name).uri;
}

export function deleteBackground(name: string | undefined) {
  if (!name) return;
  try {
    const file = new File(Paths.document, name);
    if (file.exists) file.delete();
  } catch {
    // Already gone; nothing to clean up.
  }
}
