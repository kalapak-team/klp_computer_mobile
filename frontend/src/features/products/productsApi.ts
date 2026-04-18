import { createAsyncThunk } from '@reduxjs/toolkit';
import { productService } from '../../api/services/productService';
import { categoryService } from '../../api/services/categoryService';
import { brandService } from '../../api/services/brandService';
import { bannerService } from '../../api/services/bannerService';
import { Product, ProductFilter } from '../../types/product';
import { Category } from '../../types/category';
import { Brand } from '../../types/brand';
import { PaginationMeta } from '../../types/common';
import { Banner } from './productsSlice';

export const fetchProducts = createAsyncThunk<
  { data: Product[]; meta: PaginationMeta },
  ProductFilter | undefined
>(
  'products/fetchProducts',
  async (filters, { rejectWithValue }) => {
    try {
      const response = await productService.getProducts(filters);
      return {
        data: response.data.data,
        meta: response.data.meta,
      };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch products.',
      );
    }
  },
);

export const fetchProductBySlug = createAsyncThunk<Product, string>(
  'products/fetchProductBySlug',
  async (slug, { rejectWithValue }) => {
    try {
      const response = await productService.getProductBySlug(slug);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch product.',
      );
    }
  },
);

export const fetchFeaturedProducts = createAsyncThunk<Product[]>(
  'products/fetchFeaturedProducts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await productService.getFeaturedProducts();
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch featured products.',
      );
    }
  },
);

export const fetchNewArrivals = createAsyncThunk<Product[]>(
  'products/fetchNewArrivals',
  async (_, { rejectWithValue }) => {
    try {
      const response = await productService.getNewArrivals();
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch new arrivals.',
      );
    }
  },
);

export const searchProducts = createAsyncThunk<Product[], string>(
  'products/searchProducts',
  async (query, { rejectWithValue }) => {
    try {
      const response = await productService.searchProducts(query);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Search failed.',
      );
    }
  },
);

export const fetchCategories = createAsyncThunk<Category[]>(
  'products/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await categoryService.getCategories();
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch categories.',
      );
    }
  },
);

export const fetchBrands = createAsyncThunk<Brand[]>(
  'products/fetchBrands',
  async (_, { rejectWithValue }) => {
    try {
      const response = await brandService.getBrands();
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch brands.',
      );
    }
  },
);

export const fetchBanners = createAsyncThunk<Banner[]>(
  'products/fetchBanners',
  async (_, { rejectWithValue }) => {
    try {
      const response = await bannerService.getBanners();
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch banners.',
      );
    }
  },
);
