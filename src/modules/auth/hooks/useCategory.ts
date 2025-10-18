import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import API_CLIENT from '@/services/api-client';
import { Routes } from '@/services/api/routes/routes';
import { _queryClient } from '@/context/QueryProvider';

// Types for category operations
interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  type: 'INCOME' | 'EXPENSE';
  parentId?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CreateCategoryData {
  name: string;
  description: string;
  icon: string;
  color: string;
  type: 'INCOME' | 'EXPENSE';
  parentId?: string;
  isActive: boolean;
}

interface UpdateCategoryData extends Partial<CreateCategoryData> {}

// Types for available icons
interface AvailableIcon {
  name: string;
  path: string;
  url: string;
  category: string;
  description: string;
}

interface AvailableIconsResponse {
  icons: AvailableIcon[];
  total: number;
  categories: string[];
}

export function useCategory() {
  const { token } = useAuthStore();

  // ✅ Query to get all categories
  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await API_CLIENT.get(Routes.categories.getAll);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // ✅ Query to get categories by type
  const getCategoriesByTypeQuery = (type: 'INCOME' | 'EXPENSE') =>
    useQuery({
      queryKey: ['categories', 'by-type', type],
      queryFn: async () => {
        const response = await API_CLIENT.get(Routes.categories.getAll, {
          params: { type },
        });
        return response.data;
      },
      enabled: !!token && !!type,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Query to get category by ID
  const getCategoryByIdQuery = (id: string) =>
    useQuery({
      queryKey: ['category', id],
      queryFn: async () => {
        const response = await API_CLIENT.get(Routes.categories.getById(id));
        return response.data;
      },
      enabled: !!token && !!id,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Query to get categories hierarchy
  const getCategoriesHierarchyQuery = (type?: 'INCOME' | 'EXPENSE') =>
    useQuery({
      queryKey: ['categories', 'hierarchy', type],
      queryFn: async () => {
        const response = await API_CLIENT.get(Routes.categories.getHierarchy, {
          params: type ? { type } : undefined,
        });
        return response.data;
      },
      enabled: !!token,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Query to get available icons
  const getAvailableIconsQuery = useQuery({
    queryKey: ['categories', 'available-icons'],
    queryFn: async (): Promise<AvailableIconsResponse> => {
      const response = await API_CLIENT.get(
        Routes.categories.getAvailableIcons
      );
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 30, // Cache for 30 minutes (icons don't change often)
  });

  // ✅ Mutation for create category
  const createCategoryMutation = useMutation({
    mutationFn: async (categoryData: CreateCategoryData) => {
      const response = await API_CLIENT.post(
        Routes.categories.create,
        categoryData
      );
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch categories list
      _queryClient.invalidateQueries({ queryKey: ['categories'] });
      _queryClient.invalidateQueries({ queryKey: ['categories', 'hierarchy'] });
    },
    onError: (error: any) => {
      console.error('Create category error:', error);
    },
  });

  // ✅ Mutation for update category
  const updateCategoryMutation = useMutation({
    mutationFn: async ({
      id,
      categoryData,
    }: {
      id: string;
      categoryData: UpdateCategoryData;
    }) => {
      const response = await API_CLIENT.patch(
        Routes.categories.update(id),
        categoryData
      );
      return response.data;
    },
    onSuccess: (data, { id }) => {
      // Invalidate and refetch categories list and specific category
      _queryClient.invalidateQueries({ queryKey: ['categories'] });
      _queryClient.invalidateQueries({ queryKey: ['category', id] });
      _queryClient.invalidateQueries({ queryKey: ['categories', 'hierarchy'] });
    },
    onError: (error: any) => {
      console.error('Update category error:', error);
    },
  });

  // ✅ Mutation for delete category
  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await API_CLIENT.delete(Routes.categories.delete(id));
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch categories list
      _queryClient.invalidateQueries({ queryKey: ['categories'] });
      _queryClient.invalidateQueries({ queryKey: ['categories', 'hierarchy'] });
    },
    onError: (error: any) => {
      console.error('Delete category error:', error);
    },
  });

  return {
    // Queries
    categoriesQuery,
    getCategoriesByTypeQuery,
    getCategoryByIdQuery,
    getCategoriesHierarchyQuery,
    getAvailableIconsQuery,

    // Mutations
    createCategoryMutation,
    updateCategoryMutation,
    deleteCategoryMutation,
  };
}
