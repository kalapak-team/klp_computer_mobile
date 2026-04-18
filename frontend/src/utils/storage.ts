import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = '@klp_token';
const USER_KEY = '@klp_user';

export const getItem = async (key: string): Promise<string | null> => {
  return AsyncStorage.getItem(key);
};

export const setItem = async (key: string, value: string): Promise<void> => {
  await AsyncStorage.setItem(key, value);
};

export const removeItem = async (key: string): Promise<void> => {
  await AsyncStorage.removeItem(key);
};

export const clear = async (): Promise<void> => {
  await AsyncStorage.clear();
};

export const saveToken = async (token: string): Promise<void> => {
  await setItem(TOKEN_KEY, token);
};

export const getToken = async (): Promise<string | null> => {
  return getItem(TOKEN_KEY);
};

export const removeToken = async (): Promise<void> => {
  await removeItem(TOKEN_KEY);
};

export const saveUser = async (user: object): Promise<void> => {
  await setItem(USER_KEY, JSON.stringify(user));
};

export const getUser = async <T>(): Promise<T | null> => {
  const data = await getItem(USER_KEY);
  return data ? JSON.parse(data) : null;
};

export const removeUser = async (): Promise<void> => {
  await removeItem(USER_KEY);
};
