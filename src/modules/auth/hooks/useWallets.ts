import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import API_CLIENT from '@/services/api-client';
import { Routes } from '@/services/api/routes/routes';
import { _queryClient } from '@/context/QueryProvider';
import { useToast } from '@/components/ToastNotify/ToastContext';

// Types for bank and wallet entities
interface Bank {
  code: string;
  name: string;
  fullName: string;
  logo: string;
  color: string;
  type: 'BANK';
  isPopular: boolean;
}

interface EWallet {
  code: string;
  name: string;
  description: string;
  logo: string;
  color: string;
  type: 'WALLET';
  isPopular: boolean;
}

interface BanksResponse {
  banks: Bank[];
  wallets: EWallet[];
}

// Types for wallet operations
interface CreateWalletData {
  name: string;
  type: 'BANK' | 'ONLINE_WALLET' | 'CASH';
  balance: number;
  description: string;
  icon: string;
  color: string;
  bankName?: string;
  accountNumber?: string;
  isActive: boolean;
}

interface UpdateWalletData extends Partial<CreateWalletData> {}

export function useWallets() {
  const { token } = useAuthStore();
  const { showToast } = useToast();

  // ✅ Query to get all banks and e-wallets
  const banksQuery = useQuery({
    queryKey: ['banks'],
    queryFn: async (): Promise<BanksResponse> => {
      const response = await API_CLIENT.get(Routes.banks.getAll);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 30, // Cache for 30 minutes (banks don't change often)
  });

  // ✅ Query to get all wallets
  const walletsQuery = useQuery({
    queryKey: ['wallets'],
    queryFn: async () => {
      const response = await API_CLIENT.get(Routes.wallets.getAll);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // ✅ Query to get wallet by ID
  const getWalletByIdQuery = (id: string) =>
    useQuery({
      queryKey: ['wallets', id],
      queryFn: async () => {
        const response = await API_CLIENT.get(Routes.wallets.getById(id));
        return response.data;
      },
      enabled: !!token && !!id,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Query to get total balance
  const totalBalanceQuery = useQuery({
    queryKey: ['wallets', 'total-balance'],
    queryFn: async () => {
      const response = await API_CLIENT.get(Routes.wallets.getTotalBalance);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // ✅ Query to get wallets by type
  const getWalletsByTypeQuery = (type: 'BANK' | 'ONLINE_WALLET' | 'CASH') =>
    useQuery({
      queryKey: ['wallets', 'by-type', type],
      queryFn: async () => {
        const response = await API_CLIENT.get(Routes.wallets.getByType, {
          params: { type },
        });
        return response.data;
      },
      enabled: !!token && !!type,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Mutation for create wallet
  const createWalletMutation = useMutation({
    mutationFn: async (walletData: CreateWalletData) => {
      const response = await API_CLIENT.post(Routes.wallets.create, walletData);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch wallets list
      _queryClient.invalidateQueries({ queryKey: ['wallets'] });
      _queryClient.invalidateQueries({
        queryKey: ['wallets', 'total-balance'],
      });
      showToast('Tạo ví thành công!', 'success');
    },
    onError: (error: any) => {
      console.error('Create wallet error:', error);
      showToast('Không thể tạo ví. Vui lòng thử lại.', 'error');
    },
  });

  // ✅ Mutation for update wallet
  const updateWalletMutation = useMutation({
    mutationFn: async ({
      id,
      walletData,
    }: {
      id: string;
      walletData: UpdateWalletData;
    }) => {
      const response = await API_CLIENT.patch(
        Routes.wallets.update(id),
        walletData
      );
      return response.data;
    },
    onSuccess: (data, { id }) => {
      // Invalidate and refetch wallets list and specific wallet
      _queryClient.invalidateQueries({ queryKey: ['wallets'] });
      _queryClient.invalidateQueries({ queryKey: ['wallet', id] });
      _queryClient.invalidateQueries({
        queryKey: ['wallets', 'total-balance'],
      });
      showToast('Cập nhật ví thành công!', 'success');
    },
    onError: (error: any) => {
      console.error('Update wallet error:', error);
      showToast('Không thể cập nhật ví. Vui lòng thử lại.', 'error');
    },
  });

  // ✅ Mutation for delete wallet
  const deleteWalletMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await API_CLIENT.delete(Routes.wallets.delete(id));
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch wallets list
      _queryClient.invalidateQueries({ queryKey: ['wallets'] });
      _queryClient.invalidateQueries({
        queryKey: ['wallets', 'total-balance'],
      });
      showToast('Xóa ví thành công!', 'success');
    },
    onError: (error: any) => {
      console.error('Delete wallet error:', error);
      showToast('Không thể xóa ví. Vui lòng thử lại.', 'error');
    },
  });

  return {
    // Queries
    banksQuery,
    walletsQuery,
    getWalletByIdQuery,
    totalBalanceQuery,
    getWalletsByTypeQuery,

    // Mutations
    createWalletMutation,
    updateWalletMutation,
    deleteWalletMutation,
  };
}
