import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import API_CLIENT from '@/services/api-client';
import { Routes } from '@/services/api/routes/routes';
import { _queryClient } from '@/context/QueryProvider';

// Types for budget operations
interface Budget {
  id: string;
  name: string;
  amount: number;
  spent: number;
  remaining: number;
  percentageUsed: number;
  period: string;
  startDate: string;
  endDate: string;
  category: any;
  alertStatus: any;
  daysRemaining: number;
  isActive: boolean;
}

interface CreateBudgetData {
  amount: number;
  categoryId?: string; // Optional for total budget
}

interface UpdateBudgetData {
  amount?: number;
  categoryId?: string;
}

// Types for budget filters
interface BudgetFilters {
  isActive?: boolean;
  categoryId?: string;
}

export function useBudgets() {
  const { token } = useAuthStore();

  // ✅ Query to get all budgets
  const budgetsQuery = useQuery({
    queryKey: ['budgets'],
    queryFn: async () => {
      const response = await API_CLIENT.get(Routes.budgets.getAll);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // ✅ Query to get budgets with filters
  const getBudgetsWithFiltersQuery = (filters: BudgetFilters) =>
    useQuery({
      queryKey: ['budgets', 'filtered', filters],
      queryFn: async () => {
        const response = await API_CLIENT.get(Routes.budgets.getAll, {
          params: filters,
        });
        return response.data;
      },
      enabled: !!token,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Query to get budget by ID
  const getBudgetByIdQuery = (id: string) =>
    useQuery({
      queryKey: ['budget', id],
      queryFn: async () => {
        const response = await API_CLIENT.get(Routes.budgets.getById(id));
        return response.data;
      },
      enabled: !!token && !!id,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Query to get budget overview
  const getBudgetOverviewQuery = useQuery({
    queryKey: ['budgets', 'overview'],
    queryFn: async () => {
      const response = await API_CLIENT.get(Routes.budgets.getOverview);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // ✅ Query to get budget alerts
  const getBudgetAlertsQuery = useQuery({
    queryKey: ['budgets', 'alerts'],
    queryFn: async () => {
      const response = await API_CLIENT.get(Routes.budgets.getAlerts);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // ✅ Mutation for create budget
  const createBudgetMutation = useMutation({
    mutationFn: async (budgetData: CreateBudgetData) => {
      const response = await API_CLIENT.post(Routes.budgets.create, budgetData);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch budgets list
      _queryClient.invalidateQueries({ queryKey: ['budgets'] });
      _queryClient.invalidateQueries({
        queryKey: ['budgets', 'overview'],
      });
      _queryClient.invalidateQueries({ queryKey: ['budgets', 'alerts'] });
    },
    onError: (error: any) => {
      console.error('Create budget error:', error);
    },
  });

  // ✅ Mutation for update budget
  const updateBudgetMutation = useMutation({
    mutationFn: async ({
      id,
      budgetData,
    }: {
      id: string;
      budgetData: UpdateBudgetData;
    }) => {
      const response = await API_CLIENT.patch(
        Routes.budgets.update(id),
        budgetData
      );
      return response.data;
    },
    onSuccess: (data, { id }) => {
      // Invalidate and refetch budgets list, specific budget, and related queries
      _queryClient.invalidateQueries({ queryKey: ['budgets'] });
      _queryClient.invalidateQueries({ queryKey: ['budget', id] });
      _queryClient.invalidateQueries({
        queryKey: ['budgets', 'overview'],
      });
      _queryClient.invalidateQueries({ queryKey: ['budgets', 'alerts'] });
    },
    onError: (error: any) => {
      console.error('Update budget error:', error);
    },
  });

  const updateBudgetMutationBlobal = useMutation({
    mutationFn: async ({ budgetData }: { budgetData: UpdateBudgetData }) => {
      const response = await API_CLIENT.patch(
        Routes.budgets.updateAll,
        budgetData
      );
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch budgets list, specific budget, and related queries
      _queryClient.invalidateQueries({ queryKey: ['budgets'] });
      _queryClient.invalidateQueries({
        queryKey: ['budgets', 'overview'],
      });
      _queryClient.invalidateQueries({ queryKey: ['budgets', 'alerts'] });
    },
    onError: (error: any) => {
      console.error('Update budget error:', error);
    },
  });

  // ✅ Mutation for delete budget
  const deleteBudgetMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await API_CLIENT.delete(Routes.budgets.delete(id));
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch budgets list
      _queryClient.invalidateQueries({ queryKey: ['budgets'] });
      _queryClient.invalidateQueries({
        queryKey: ['budgets', 'overview'],
      });
      _queryClient.invalidateQueries({ queryKey: ['budgets', 'alerts'] });
    },
    onError: (error: any) => {
      console.error('Delete budget error:', error);
    },
  });

  // ✅ Mutation for create recurring budget
  const createRecurringBudgetMutation = useMutation({
    mutationFn: async () => {
      const response = await API_CLIENT.post(Routes.budgets.createRecurring);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch budgets list
      _queryClient.invalidateQueries({ queryKey: ['budgets'] });
      _queryClient.invalidateQueries({
        queryKey: ['budgets', 'overview'],
      });
      _queryClient.invalidateQueries({ queryKey: ['budgets', 'alerts'] });
    },
    onError: (error: any) => {
      console.error('Create recurring budget error:', error);
    },
  });

  return {
    // Queries
    budgetsQuery,
    getBudgetsWithFiltersQuery,
    getBudgetByIdQuery,
    getBudgetOverviewQuery,
    getBudgetAlertsQuery,

    // Mutations
    createBudgetMutation,
    updateBudgetMutation,
    updateBudgetMutationBlobal,
    deleteBudgetMutation,
    createRecurringBudgetMutation,
  };
}
