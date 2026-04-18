import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product, ProductFilter } from '../../types/product';
import { Category } from '../../types/category';
import { Brand } from '../../types/brand';
import { PaginationMeta } from '../../types/common';
import {
  fetchProducts,
  fetchProductBySlug,
  fetchFeaturedProducts,
  fetchNewArrivals,
  searchProducts,
  fetchCategories,
  fetchBrands,
  fetchBanners,
} from './productsApi';

export interface Banner {
  id: string;
  title: string;
  image: string;
  link?: string;
  is_active: boolean;
  sort_order: number;
}

interface ProductsState {
  products: Product[];
  featuredProducts: Product[];
  newArrivals: Product[];
  currentProduct: Product | null;
  searchResults: Product[];
  categories: Category[];
  brands: Brand[];
  banners: Banner[];
  filters: ProductFilter;
  pagination: PaginationMeta | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: ProductsState = {
  products: [],
  featuredProducts: [],
  newArrivals: [],
  currentProduct: null,
  searchResults: [],
  categories: [],
  brands: [],
  banners: [],
  filters: {},
  pagination: null,
  isLoading: false,
  error: null,
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setFilters(state, action: PayloadAction<ProductFilter>) {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters(state) {
      state.filters = {};
    },
    setCurrentProduct(state, action: PayloadAction<Product | null>) {
      state.currentProduct = action.payload;
    },
  },
  extraReducers: (builder) => {
    // fetchProducts
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.products = action.payload.data;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // fetchProductBySlug
    builder
      .addCase(fetchProductBySlug.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProductBySlug.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentProduct = action.payload;
      })
      .addCase(fetchProductBySlug.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // fetchFeaturedProducts
    builder
      .addCase(fetchFeaturedProducts.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchFeaturedProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.featuredProducts = action.payload;
      })
      .addCase(fetchFeaturedProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // fetchNewArrivals
    builder
      .addCase(fetchNewArrivals.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchNewArrivals.fulfilled, (state, action) => {
        state.isLoading = false;
        state.newArrivals = action.payload;
      })
      .addCase(fetchNewArrivals.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // searchProducts
    builder
      .addCase(searchProducts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.searchResults = action.payload;
      })
      .addCase(searchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // fetchCategories
    builder
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      });

    // fetchBrands
    builder
      .addCase(fetchBrands.fulfilled, (state, action) => {
        state.brands = action.payload;
      });

    // fetchBanners
    builder
      .addCase(fetchBanners.fulfilled, (state, action) => {
        state.banners = action.payload;
      });
  },
});

export const { setFilters, clearFilters, setCurrentProduct } = productsSlice.actions;
export default productsSlice.reducer;
