import React, { useContext } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ThemeContext } from '@contexts/ThemeContext';
import { CartStackParamList } from './types';

import CartScreen from '@screens/cart/CartScreen';
import CheckoutScreen from '@screens/cart/CheckoutScreen';
import AddressSelectScreen from '@screens/cart/AddressSelectScreen';
import AddAddressScreen from '@screens/cart/AddAddressScreen';
import PaymentScreen from '@screens/cart/PaymentScreen';
import OrderConfirmScreen from '@screens/cart/OrderConfirmScreen';
import CouponScreen from '@screens/cart/CouponScreen';

const Stack = createNativeStackNavigator<CartStackParamList>();

const CartNavigator: React.FC = () => {
  const { theme } = useContext(ThemeContext);

  return (
    <Stack.Navigator
      initialRouteName="Cart"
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
        name="Cart"
        component={CartScreen}
        options={{ title: 'My Cart' }}
      />
      <Stack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{ title: 'Checkout' }}
      />
      <Stack.Screen
        name="AddressSelect"
        component={AddressSelectScreen}
        options={{ title: 'Select Address' }}
      />
      <Stack.Screen
        name="AddAddress"
        component={AddAddressScreen}
        options={{ title: 'Add Address' }}
      />
      <Stack.Screen
        name="Payment"
        component={PaymentScreen}
        options={{ title: 'Payment' }}
      />
      <Stack.Screen
        name="OrderConfirm"
        component={OrderConfirmScreen}
        options={{
          title: 'Order Confirmed',
          headerBackVisible: false,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="Coupon"
        component={CouponScreen}
        options={{ title: 'Apply Coupon', presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
};

export default CartNavigator;
