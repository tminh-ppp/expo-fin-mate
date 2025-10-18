import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import API_CLIENT from '@/services/api-client';
import { Routes } from '@/services/api/routes/routes';
import { _queryClient } from '@/context/QueryProvider';

// Types for borrower operations
interface Borrower {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

interface CreateBorrowerData {
  name: string;
}

interface UpdateBorrowerData {
  name: string;
}

// Types for borrower filters
interface BorrowerFilters {
  search?: string;
}

export function useBorrowers() {
  const { token } = useAuthStore();

  // ✅ Query to get all borrowers (GET /borrowers)
  const borrowersQuery = useQuery({
    queryKey: ['borrowers'],
    queryFn: async () => {
      const response = await API_CLIENT.get(Routes.borrowers.getAll);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // ✅ Query to get borrowers with search filter (GET /borrowers?search=...)
  const getBorrowersWithFiltersQuery = (filters: BorrowerFilters) =>
    useQuery({
      queryKey: ['borrowers', 'filtered', filters],
      queryFn: async () => {
        const response = await API_CLIENT.get(Routes.borrowers.getAll, {
          params: filters,
        });
        return response.data;
      },
      enabled: !!token,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Query to get borrower by ID (GET /borrowers/{id})
  const getBorrowerByIdQuery = (id: string) =>
    useQuery({
      queryKey: ['borrower', id],
      queryFn: async () => {
        const response = await API_CLIENT.get(Routes.borrowers.getById(id));
        return response.data;
      },
      enabled: !!token && !!id,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Mutation for create borrower (POST /borrowers)
  const createBorrowerMutation = useMutation({
    mutationFn: async (borrowerData: CreateBorrowerData) => {
      const response = await API_CLIENT.post(
        Routes.borrowers.create,
        borrowerData
      );
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch borrowers list
      _queryClient.invalidateQueries({ queryKey: ['borrowers'] });
    },
    onError: (error: any) => {
      console.error('Create borrower error:', error);
    },
  });

  // ✅ Mutation for update borrower (PATCH /borrowers/{id})
  const updateBorrowerMutation = useMutation({
    mutationFn: async ({
      id,
      borrowerData,
    }: {
      id: string;
      borrowerData: UpdateBorrowerData;
    }) => {
      const response = await API_CLIENT.patch(
        Routes.borrowers.update(id),
        borrowerData
      );
      return response.data;
    },
    onSuccess: (data, { id }) => {
      // Invalidate and refetch borrowers list and specific borrower
      _queryClient.invalidateQueries({ queryKey: ['borrowers'] });
      _queryClient.invalidateQueries({ queryKey: ['borrower', id] });
    },
    onError: (error: any) => {
      console.error('Update borrower error:', error);
    },
  });

  return {
    // Queries
    borrowersQuery,
    getBorrowersWithFiltersQuery,
    getBorrowerByIdQuery,

    // Mutations
    createBorrowerMutation,
    updateBorrowerMutation,
  };
}
