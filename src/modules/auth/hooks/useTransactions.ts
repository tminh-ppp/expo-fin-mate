import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import API_CLIENT from '@/services/api-client';
import { Routes } from '@/services/api/routes/routes';
import { _queryClient } from '@/context/QueryProvider';

// Types for transaction operations
interface Transaction {
  id: string;
  amount: number;
  description: string;
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  date: string;
  imageUrl?: string;
  categoryId: string;
  fromWalletId: string;
  toWalletId?: string;
  loanId?: string;
  createdAt: string;
  updatedAt: string;
}

interface CreateTransactionData {
  amount: number;
  description: string;
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  date: string;
  imageUrl?: string;
  categoryId: string;
  fromWalletId?: string;
  toWalletId?: string;
  loanId?: string;
}

interface UpdateTransactionData extends Partial<CreateTransactionData> {}

// Types for transaction filters
interface TransactionFilters {
  type?: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  walletId?: string;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

// Types for transaction statistics
interface TransactionStatistics {
  totalIncome: number;
  totalExpense: number;
  totalTransfer: number;
  netAmount: number;
  transactionCount: number;
  // Add more statistics fields as needed based on API response
}

export function useTransactions() {
  const { token } = useAuthStore();

  // ✅ Query to get all transactions with filters
  const transactionsQuery = useQuery({
    queryKey: ['transactions'],
    queryFn: async () => {
      const response = await API_CLIENT.get(Routes.transactions.getAll);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // ✅ Query to get transactions with filters
  const getTransactionsWithFiltersQuery = (filters: TransactionFilters) =>
    useQuery({
      queryKey: ['transactions', 'filtered', filters],
      queryFn: async () => {
        const response = await API_CLIENT.get(Routes.transactions.getAll, {
          params: filters,
        });
        return response.data;
      },
      enabled: !!token,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Query to get transaction by ID
  const getTransactionByIdQuery = (id: string) =>
    useQuery({
      queryKey: ['transaction', id],
      queryFn: async () => {
        const response = await API_CLIENT.get(Routes.transactions.getById(id));
        return response.data;
      },
      enabled: !!token && !!id,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Query to get transaction statistics
  const getTransactionStatisticsQuery = (
    startDate?: string,
    endDate?: string
  ) =>
    useQuery({
      queryKey: ['transactions', 'statistics', startDate, endDate],
      queryFn: async (): Promise<TransactionStatistics> => {
        const response = await API_CLIENT.get(
          Routes.transactions.getStatistics,
          {
            params: {
              startDate,
              endDate,
            },
          }
        );
        return response.data;
      },
      enabled: !!token,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Mutation for create transaction
  const createTransactionMutation = useMutation({
    mutationFn: async (transactionData: CreateTransactionData) => {
      const response = await API_CLIENT.post(
        Routes.transactions.create,
        transactionData
      );
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch transactions list and statistics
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
      console.error('Create transaction error:', error);
    },
  });

  // ✅ Mutation for update transaction
  const updateTransactionMutation = useMutation({
    mutationFn: async ({
      id,
      transactionData,
    }: {
      id: string;
      transactionData: UpdateTransactionData;
    }) => {
      const response = await API_CLIENT.patch(
        Routes.transactions.update(id),
        transactionData
      );
      return response.data;
    },
    onSuccess: (data, { id }) => {
      // Invalidate and refetch transactions list, specific transaction, and statistics
      _queryClient.invalidateQueries({ queryKey: ['transactions'] });
      _queryClient.invalidateQueries({ queryKey: ['transaction', id] });
      _queryClient.invalidateQueries({
        queryKey: ['transactions', 'statistics'],
      });

      // Invalidate analytics queries
      _queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
    onError: (error: any) => {
      console.error('Update transaction error:', error);
    },
  });

  // ✅ Mutation for delete transaction
  const deleteTransactionMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await API_CLIENT.delete(Routes.transactions.delete(id));
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch transactions list and statistics
      _queryClient.invalidateQueries({ queryKey: ['transactions'] });
      _queryClient.invalidateQueries({
        queryKey: ['transactions', 'statistics'],
      });

      // Invalidate analytics queries
      _queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
    onError: (error: any) => {
      console.error('Delete transaction error:', error);
    },
  });

  return {
    // Queries
    transactionsQuery,
    getTransactionsWithFiltersQuery,
    getTransactionByIdQuery,
    getTransactionStatisticsQuery,

    // Mutations
    createTransactionMutation,
    updateTransactionMutation,
    deleteTransactionMutation,
  };
}
