import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import API_CLIENT from '@/services/api-client';
import { Routes } from '@/services/api/routes/routes';
import { _queryClient } from '@/context/QueryProvider';

// Types for savings goal operations
interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  progressPercentage: number;
  remainingAmount: number;
  deadline: string;
  daysRemaining: number;
  description: string;
  isCompleted: boolean;
  reminderEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CreateSavingsGoalData {
  name: string;
  targetAmount: number;
  deadline: string;
  description?: string;
  reminderEnabled?: boolean;
}

interface UpdateSavingsGoalData {
  name?: string;
  targetAmount?: number;
  deadline?: string;
  description?: string;
  reminderEnabled?: boolean;
}

interface AddAmountData {
  amount: number;
  walletId: string;
  note?: string;
}

// Types for savings goal statistics
interface SavingsGoalStats {
  totalGoals: number;
  completedGoals: number;
  activeGoals: number;
  totalTargetAmount: number;
  totalCurrentAmount: number;
  overallProgress: number;
}

// Types for savings goal history statistics
interface SavingsGoalHistoryStats {
  totalTransactions: number;
  totalAmount: number;
  averageAmount: number;
  transactions: Array<{
    id: string;
    amount: number;
    note: string;
    wallet: any;
    savingsGoal: any;
    createdAt: string;
  }>;
  monthlyStats: string[];
}

// Types for savings goal history filters
interface SavingsGoalHistoryFilters {
  savingsGoalId?: string;
}

export function useSavings() {
  const { token } = useAuthStore();

  // ✅ Query to get all savings goals
  const savingsGoalsQuery = useQuery({
    queryKey: ['savings-goals'],
    queryFn: async () => {
      const response = await API_CLIENT.get(Routes.savingsGoals.getAll);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // ✅ Query to get savings goal by ID
  const getSavingsGoalByIdQuery = (id: string) =>
    useQuery({
      queryKey: ['savings-goal', id],
      queryFn: async () => {
        const response = await API_CLIENT.get(Routes.savingsGoals.getById(id));
        return response.data;
      },
      enabled: !!token && !!id,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Query to get active savings goals
  const getActiveSavingsGoalsQuery = useQuery({
    queryKey: ['savings-goals', 'active'],
    queryFn: async () => {
      const response = await API_CLIENT.get(Routes.savingsGoals.getActive);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // ✅ Query to get completed savings goals
  const getCompletedSavingsGoalsQuery = useQuery({
    queryKey: ['savings-goals', 'completed'],
    queryFn: async () => {
      const response = await API_CLIENT.get(Routes.savingsGoals.getCompleted);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // ✅ Query to get savings goals statistics
  const getSavingsGoalsStatsQuery = useQuery({
    queryKey: ['savings-goals', 'stats'],
    queryFn: async (): Promise<SavingsGoalStats> => {
      const response = await API_CLIENT.get(Routes.savingsGoals.getStats);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // ✅ Query to get savings goal history statistics
  const getSavingsGoalHistoryStatsQuery = (
    filters: SavingsGoalHistoryFilters
  ) =>
    useQuery({
      queryKey: ['savings-goals', 'history-stats', filters],
      queryFn: async (): Promise<SavingsGoalHistoryStats> => {
        const response = await API_CLIENT.get(
          Routes.savingsGoals.getHistoryStats,
          {
            params: filters,
          }
        );
        return response.data;
      },
      enabled: !!token,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Mutation for create savings goal
  const createSavingsGoalMutation = useMutation({
    mutationFn: async (savingsGoalData: CreateSavingsGoalData) => {
      const response = await API_CLIENT.post(
        Routes.savingsGoals.create,
        savingsGoalData
      );
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch savings goals list and statistics
      _queryClient.invalidateQueries({ queryKey: ['savings-goals'] });
      _queryClient.invalidateQueries({ queryKey: ['savings-goals', 'active'] });
      _queryClient.invalidateQueries({
        queryKey: ['savings-goals', 'completed'],
      });
      _queryClient.invalidateQueries({ queryKey: ['savings-goals', 'stats'] });
    },
    onError: (error: any) => {
      console.error('Create savings goal error:', error);
    },
  });

  // ✅ Mutation for update savings goal
  const updateSavingsGoalMutation = useMutation({
    mutationFn: async ({
      id,
      savingsGoalData,
    }: {
      id: string;
      savingsGoalData: UpdateSavingsGoalData;
    }) => {
      const response = await API_CLIENT.patch(
        Routes.savingsGoals.update(id),
        savingsGoalData
      );
      return response.data;
    },
    onSuccess: (data, { id }) => {
      // Invalidate and refetch savings goals list, specific goal, and statistics
      _queryClient.invalidateQueries({ queryKey: ['savings-goals'] });
      _queryClient.invalidateQueries({ queryKey: ['savings-goal', id] });
      _queryClient.invalidateQueries({ queryKey: ['savings-goals', 'active'] });
      _queryClient.invalidateQueries({
        queryKey: ['savings-goals', 'completed'],
      });
      _queryClient.invalidateQueries({ queryKey: ['savings-goals', 'stats'] });
    },
    onError: (error: any) => {
      console.error('Update savings goal error:', error);
    },
  });

  // ✅ Mutation for delete savings goal
  const deleteSavingsGoalMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await API_CLIENT.delete(Routes.savingsGoals.delete(id));
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch savings goals list and statistics
      _queryClient.invalidateQueries({ queryKey: ['savings-goals'] });
      _queryClient.invalidateQueries({ queryKey: ['savings-goals', 'active'] });
      _queryClient.invalidateQueries({
        queryKey: ['savings-goals', 'completed'],
      });
      _queryClient.invalidateQueries({ queryKey: ['savings-goals', 'stats'] });
    },
    onError: (error: any) => {
      console.error('Delete savings goal error:', error);
    },
  });

  // ✅ Mutation for add amount to savings goal
  const addAmountToSavingsGoalMutation = useMutation({
    mutationFn: async ({
      id,
      addAmountData,
    }: {
      id: string;
      addAmountData: AddAmountData;
    }) => {
      const response = await API_CLIENT.post(
        Routes.savingsGoals.addAmount(id),
        addAmountData
      );
      return response.data;
    },
    onSuccess: (data, { id }) => {
      // Invalidate and refetch savings goals list, specific goal, and statistics
      _queryClient.invalidateQueries({ queryKey: ['savings-goals'] });
      _queryClient.invalidateQueries({ queryKey: ['savings-goal', id] });
      _queryClient.invalidateQueries({ queryKey: ['savings-goals', 'active'] });
      _queryClient.invalidateQueries({
        queryKey: ['savings-goals', 'completed'],
      });
      _queryClient.invalidateQueries({ queryKey: ['savings-goals', 'stats'] });
      _queryClient.invalidateQueries({
        queryKey: ['savings-goals', 'history-stats'],
      });
      _queryClient.invalidateQueries({ queryKey: ['wallets'] });
      _queryClient.invalidateQueries({
        queryKey: ['wallets', 'total-balance'],
      });
    },
    onError: (error: any) => {
      console.error('Add amount to savings goal error:', error);
    },
  });

  return {
    // Queries
    savingsGoalsQuery,
    getSavingsGoalByIdQuery,
    getActiveSavingsGoalsQuery,
    getCompletedSavingsGoalsQuery,
    getSavingsGoalsStatsQuery,
    getSavingsGoalHistoryStatsQuery,

    // Mutations
    createSavingsGoalMutation,
    updateSavingsGoalMutation,
    deleteSavingsGoalMutation,
    addAmountToSavingsGoalMutation,
  };
}
