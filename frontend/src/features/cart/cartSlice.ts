import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem } from '../../types/cart';
import {
  fetchCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCartItems,
  syncCart,
} from './cartApi';

interface CartState {
  items: CartItem[];
  totalAmount: number;
  totalItems: number;
  couponCode: string | null;
  discount: number;
  isLoading: boolean;
}

const calculateTotals = (items: CartItem[], discount: number) => {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalAmount = Math.max(0, subtotal - discount);
  return { totalItems, totalAmount };
};

const initialState: CartState = {
  items: [],
  totalAmount: 0,
  totalItems: 0,
  couponCode: null,
  discount: 0,
  isLoading: false,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem(state, action: PayloadAction<CartItem>) {
      const existing = state.items.find((i) => i.id === action.payload.id);
      if (existing) {
        existing.quantity += action.payload.quantity;
      } else {
        state.items.push(action.payload);
      }
      const totals = calculateTotals(state.items, state.discount);
      state.totalItems = totals.totalItems;
      state.totalAmount = totals.totalAmount;
    },
    removeItem(state, action: PayloadAction<string>) {
      state.items = state.items.filter((i) => i.id !== action.payload);
      const totals = calculateTotals(state.items, state.discount);
      state.totalItems = totals.totalItems;
      state.totalAmount = totals.totalAmount;
    },
    updateQuantity(state, action: PayloadAction<{ id: string; quantity: number }>) {
      const item = state.items.find((i) => i.id === action.payload.id);
      if (item) {
        item.quantity = action.payload.quantity;
      }
      const totals = calculateTotals(state.items, state.discount);
      state.totalItems = totals.totalItems;
      state.totalAmount = totals.totalAmount;
    },
    clearCart(state) {
      state.items = [];
      state.totalAmount = 0;
      state.totalItems = 0;
      state.couponCode = null;
      state.discount = 0;
    },
    applyCoupon(state, action: PayloadAction<{ code: string; discount: number }>) {
      state.couponCode = action.payload.code;
      state.discount = action.payload.discount;
      const totals = calculateTotals(state.items, state.discount);
      state.totalAmount = totals.totalAmount;
    },
    removeCoupon(state) {
      state.couponCode = null;
      state.discount = 0;
      const totals = calculateTotals(state.items, 0);
      state.totalAmount = totals.totalAmount;
    },
  },
  extraReducers: (builder) => {
    // fetchCart
    builder
      .addCase(fetchCart.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.items;
        state.couponCode = action.payload.coupon_code ?? null;
        state.discount = action.payload.discount;
        state.totalItems = action.payload.item_count;
        state.totalAmount = action.payload.total;
      })
      .addCase(fetchCart.rejected, (state) => {
        state.isLoading = false;
      });

    // addToCart
    builder
      .addCase(addToCart.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.items;
        state.totalItems = action.payload.item_count;
        state.totalAmount = action.payload.total;
        state.discount = action.payload.discount;
        state.couponCode = action.payload.coupon_code ?? null;
      })
      .addCase(addToCart.rejected, (state) => {
        state.isLoading = false;
      });

    // updateCartItem
    builder
      .addCase(updateCartItem.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.items;
        state.totalItems = action.payload.item_count;
        state.totalAmount = action.payload.total;
        state.discount = action.payload.discount;
      })
      .addCase(updateCartItem.rejected, (state) => {
        state.isLoading = false;
      });

    // removeCartItem
    builder
      .addCase(removeCartItem.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(removeCartItem.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.items;
        state.totalItems = action.payload.item_count;
        state.totalAmount = action.payload.total;
        state.discount = action.payload.discount;
      })
      .addCase(removeCartItem.rejected, (state) => {
        state.isLoading = false;
      });

    // clearCartItems
    builder
      .addCase(clearCartItems.fulfilled, (state) => {
        state.items = [];
        state.totalAmount = 0;
        state.totalItems = 0;
        state.couponCode = null;
        state.discount = 0;
      });

    // syncCart
    builder
      .addCase(syncCart.fulfilled, (state, action) => {
        state.items = action.payload.items;
        state.totalItems = action.payload.item_count;
        state.totalAmount = action.payload.total;
        state.discount = action.payload.discount;
        state.couponCode = action.payload.coupon_code ?? null;
      });
  },
});

export const { addItem, removeItem, updateQuantity, clearCart, applyCoupon, removeCoupon } =
  cartSlice.actions;
export default cartSlice.reducer;
