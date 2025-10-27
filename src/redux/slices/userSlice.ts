import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';
import axiosClient from '../../api/axiosClient';
import { 
  UsersState, 
  User, 
  UserFormData, 
  ApiUsersResponse, 
  ApiUserResponse 
} from '../../types';

interface FetchAllUsersResponse {
  users: User[];
  total: number;
  totalPages: number;
}

interface UpdateUserPayload {
  id: number;
  userData: UserFormData;
}

// Fetch all users for client-side operations
export const fetchAllUsers = createAsyncThunk<
  FetchAllUsersResponse,
  void,
  { rejectValue: string }
>(
  'users/fetchAllUsers',
  async (_, { rejectWithValue }) => {
    try {
      // Fetch first page to get total pages
      const firstPage = await axiosClient.get<ApiUsersResponse>('/users?page=1&per_page=6');
      const totalPages = firstPage.data.total_pages;
      
      // Fetch all pages
      const pagePromises: Promise<{ data: ApiUsersResponse }>[] = [];
      for (let i = 1; i <= totalPages; i++) {
        pagePromises.push(axiosClient.get<ApiUsersResponse>(`/users?page=${i}&per_page=6`));
      }
      
      const responses = await Promise.all(pagePromises);
      const allUsers = responses.flatMap(response => response.data.data);
      
      return {
        users: allUsers,
        total: firstPage.data.total,
        totalPages: totalPages
      };
    } catch (error) {
      const axiosError = error as AxiosError<{ error?: string }>;
      return rejectWithValue(axiosError.response?.data?.error || 'Failed to fetch users');
    }
  }
);

export const createUser = createAsyncThunk<
  ApiUserResponse,
  UserFormData,
  { rejectValue: string }
>(
  'users/createUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post<ApiUserResponse>('/users', userData);
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError<{ error?: string }>;
      return rejectWithValue(axiosError.response?.data?.error || 'Failed to create user');
    }
  }
);

export const updateUser = createAsyncThunk<
  ApiUserResponse & { id: number },
  UpdateUserPayload,
  { rejectValue: string }
>(
  'users/updateUser',
  async ({ id, userData }, { rejectWithValue }) => {
    try {
      const response = await axiosClient.put<ApiUserResponse>(`/users/${id}`, userData);
      return { id, ...response.data };
    } catch (error) {
      const axiosError = error as AxiosError<{ error?: string }>;
      return rejectWithValue(axiosError.response?.data?.error || 'Failed to update user');
    }
  }
);

export const deleteUser = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>(
  'users/deleteUser',
  async (id, { rejectWithValue }) => {
    try {
      await axiosClient.delete(`/users/${id}`);
      return id;
    } catch (error) {
      const axiosError = error as AxiosError<{ error?: string }>;
      return rejectWithValue(axiosError.response?.data?.error || 'Failed to delete user');
    }
  }
);

const initialState: UsersState = {
  allUsers: [],
  loading: false,
  error: null,
  currentPage: 1,
  totalPages: 1,
  perPage: 6,
  total: 0,
};

const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllUsers.fulfilled, (state, action: PayloadAction<FetchAllUsersResponse>) => {
        state.loading = false;
        state.allUsers = action.payload.users;
        state.total = action.payload.total;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(fetchAllUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch users';
      })
      .addCase(createUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createUser.fulfilled, (state, action: PayloadAction<ApiUserResponse>) => {
        state.loading = false;
        const newUser: User = {
          id: action.payload.id || Date.now(),
          first_name: action.payload.first_name || action.payload.name?.split(' ')[0] || '',
          last_name: action.payload.last_name || action.payload.name?.split(' ')[1] || '',
          email: action.payload.email,
          avatar: action.payload.avatar || 'https://reqres.in/img/faces/7-image.jpg',
        };
        state.allUsers.unshift(newUser);
        state.total += 1;
      })
      .addCase(createUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to create user';
      })
      .addCase(updateUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action: PayloadAction<ApiUserResponse & { id: number }>) => {
        state.loading = false;
        const index = state.allUsers.findIndex((user) => user.id === action.payload.id);
        if (index !== -1) {
          state.allUsers[index] = {
            ...state.allUsers[index],
            first_name: action.payload.first_name || action.payload.name?.split(' ')[0] || state.allUsers[index].first_name,
            last_name: action.payload.last_name || action.payload.name?.split(' ')[1] || state.allUsers[index].last_name,
            email: action.payload.email || state.allUsers[index].email,
            avatar: action.payload.avatar || state.allUsers[index].avatar,
          };
        }
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to update user';
      })
      .addCase(deleteUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteUser.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.allUsers = state.allUsers.filter((user) => user.id !== action.payload);
        state.total -= 1;
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to delete user';
      });
  },
});

export const { setCurrentPage, clearError } = userSlice.actions;
export default userSlice.reducer;