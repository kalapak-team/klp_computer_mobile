import React, { useContext } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ThemeContext } from '@contexts/ThemeContext';
import { ShopStackParamList } from './types';

import CategoryListScreen from '@screens/shop/CategoryListScreen';
import CategoryScreen from '@screens/shop/CategoryScreen';
import BrandListScreen from '@screens/shop/BrandListScreen';
import BrandScreen from '@screens/shop/BrandScreen';
import ProductListScreen from '@screens/shop/ProductListScreen';
import ProductDetailScreen from '@screens/shop/ProductDetailScreen';
import ProductImagesScreen from '@screens/shop/ProductImagesScreen';
import ReviewsScreen from '@screens/shop/ReviewsScreen';
import WriteReviewScreen from '@screens/shop/WriteReviewScreen';

const Stack = createNativeStackNavigator<ShopStackParamList>();

const ShopNavigator: React.FC = () => {
  const { theme } = useContext(ThemeContext);

  return (
    <Stack.Navigator
      initialRouteName="CategoryList"
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.surface,
        },
        headerTintColor: theme.colors.text,
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 17,
        },
        headerShadowVisible: false,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        name="CategoryList"
        component={CategoryListScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Category"
        component={CategoryScreen}
        options={({ route }) => ({ title: route.params.name })}
      />
      <Stack.Screen
        name="BrandList"
        component={BrandListScreen}
        options={{ title: 'Brands' }}
      />
      <Stack.Screen
        name="Brand"
        component={BrandScreen}
        options={({ route }) => ({ title: route.params.name })}
      />
      <Stack.Screen
        name="ProductList"
        component={ProductListScreen}
        options={({ route }) => ({ title: route.params.title || 'Products' })}
      />
      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProductImages"
        component={ProductImagesScreen}
        options={{
          headerShown: false,
          animation: 'fade',
        }}
      />
      <Stack.Screen
        name="Reviews"
        component={ReviewsScreen}
        options={{ title: 'Reviews' }}
      />
      <Stack.Screen
        name="WriteReview"
        component={WriteReviewScreen}
        options={{ title: 'Write a Review' }}
      />
    </Stack.Navigator>
  );
};

export default ShopNavigator;
