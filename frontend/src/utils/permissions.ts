import { Platform, PermissionsAndroid, Permission } from 'react-native';

export const checkPermission = async (
  permission: Permission,
): Promise<boolean> => {
  if (Platform.OS === 'android') {
    const granted = await PermissionsAndroid.check(permission);
    return granted;
  }
  return true;
};

export const requestPermission = async (
  permission: Permission,
  rationale?: {
    title: string;
    message: string;
    buttonPositive: string;
  },
): Promise<boolean> => {
  if (Platform.OS === 'android') {
    const result = await PermissionsAndroid.request(permission, rationale);
    return result === PermissionsAndroid.RESULTS.GRANTED;
  }
  return true;
};

export const requestCameraPermission = async (): Promise<boolean> => {
  return requestPermission(PermissionsAndroid.PERMISSIONS.CAMERA, {
    title: 'Camera Permission',
    message: 'KLP Computer needs access to your camera to take photos.',
    buttonPositive: 'Allow',
  });
};

export const requestStoragePermission = async (): Promise<boolean> => {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    return requestPermission(PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES);
  }
  return requestPermission(
    PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
    {
      title: 'Storage Permission',
      message: 'KLP Computer needs access to your storage to select photos.',
      buttonPositive: 'Allow',
    },
  );
};
