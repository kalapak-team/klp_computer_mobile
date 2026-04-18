import React, { useContext } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ThemeContext } from '@contexts/ThemeContext';
import { OrdersStackParamList } from './types';

import OrderListScreen from '@screens/orders/OrderListScreen';
import OrderDetailScreen from '@screens/orders/OrderDetailScreen';
import OrderTrackingScreen from '@screens/orders/OrderTrackingScreen';

const Stack = createNativeStackNavigator<OrdersStackParamList>();

const OrdersNavigator: React.FC = () => {
  const { theme } = useContext(ThemeContext);

  return (
    <Stack.Navigator
      initialRouteName="OrderList"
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
        name="OrderList"
        component={OrderListScreen}
        options={{ title: 'My Orders' }}
      />
      <Stack.Screen
        name="OrderDetail"
        component={OrderDetailScreen}
        options={{ title: 'Order Details' }}
      />
      <Stack.Screen
        name="OrderTracking"
        component={OrderTrackingScreen}
        options={{ title: 'Track Order' }}
      />
    </Stack.Navigator>
  );
};

export default OrdersNavigator;
