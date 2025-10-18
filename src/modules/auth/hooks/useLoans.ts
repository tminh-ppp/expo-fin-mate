import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import API_CLIENT from '@/services/api-client';
import { Routes } from '@/services/api/routes/routes';
import { _queryClient } from '@/context/QueryProvider';

// Types for loan operations
interface CreateLoanData {
  actionType: string;
  amount: number;
  walletId: string;
  borrowerId?: string;
  lenderName?: string;
  existingLoanId?: string;
  interestRate?: number;
  transactionDate: string;
  dueDate?: string;
  description?: string;
}

export function useLoans() {
  const { token } = useAuthStore();

  // ✅ Query to get loan detail by ID
  const getLoanDetailQuery = (id: string) =>
    useQuery({
      queryKey: ['loan', 'detail', id],
      queryFn: async () => {
        const response = await API_CLIENT.get(Routes.loans.getDetail(id));
        return response.data;
      },
      enabled: !!token && !!id,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Query to get borrowers summary
  const getBorrowersSummaryQuery = useQuery({
    queryKey: ['loans', 'borrowers', 'summary'],
    queryFn: async () => {
      const response = await API_CLIENT.get(Routes.loans.getBorrowersSummary);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // ✅ Query to get borrower detail by ID
  const getBorrowerDetailQuery = (id: string) =>
    useQuery({
      queryKey: ['loans', 'borrower', 'detail', id],
      queryFn: async () => {
        const response = await API_CLIENT.get(
          Routes.loans.getBorrowerDetail(id)
        );
        return response.data;
      },
      enabled: !!token && !!id,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Query to get lenders summary
  const getLendersSummaryQuery = useQuery({
    queryKey: ['loans', 'lenders', 'summary'],
    queryFn: async () => {
      const response = await API_CLIENT.get(Routes.loans.getLendersSummary);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // ✅ Query to get lender detail by ID
  const getLenderDetailQuery = (id: string) =>
    useQuery({
      queryKey: ['loans', 'lender', 'detail', id],
      queryFn: async () => {
        const response = await API_CLIENT.get(Routes.loans.getLenderDetail(id));
        return response.data;
      },
      enabled: !!token && !!id,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Query to get loan actions
  const getLoanActionsQuery = useQuery({
    queryKey: ['loans', 'actions'],
    queryFn: async () => {
      const response = await API_CLIENT.get(Routes.loans.getActions);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // ✅ Mutation for create loan
  const createLoanMutation = useMutation({
    mutationFn: async (loanData: CreateLoanData) => {
      const response = await API_CLIENT.post(Routes.loans.create, loanData);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch loans list and statistics
      _queryClient.invalidateQueries({ queryKey: ['loans'] });
      _queryClient.invalidateQueries({ queryKey: ['transactions'] });
      _queryClient.invalidateQueries({ queryKey: ['wallets'] });
      _queryClient.invalidateQueries({
        queryKey: ['wallets', 'total-balance'],
      });
      _queryClient.invalidateQueries({
        queryKey: ['transactions', 'statistics'],
      });

      // Invalidate analytics queries
      _queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
    onError: (error: any) => {
      console.error('Create loan error:', error);
    },
  });

  return {
    // Queries
    getLoanDetailQuery,
    getBorrowersSummaryQuery,
    getBorrowerDetailQuery,
    getLendersSummaryQuery,
    getLenderDetailQuery,
    getLoanActionsQuery,

    // Mutations
    createLoanMutation,
  };
}
