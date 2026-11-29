import {
  getCurrentUser,
  loginApi,
  logoutApi,
  registerApi,
} from "@/services/auth.api";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

export const useRegister = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: registerApi,

    onSuccess: (data) => {
      queryClient.setQueryData(["currentUser"], data.user);

      toast.success(data.message || "Account created successfully!");

      router.push("/");
    },

    onError: (error: any) => {
      const message =
        error.response?.data?.message ||
        "Registration failed. Please try again.";

      toast.error(message);
    },
  });
};

export const useLogin = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginApi,

    onSuccess: (data) => {
      queryClient.setQueryData(["currentUser"], data.user);

      router.push("/");
      toast.success("Login Successful");
    },

    onError: (error: any) => {
      const message =
        error.response?.data?.message || "Login failed. Please try again.";

      toast.error(message);
    },
  });
};

export const useGetUser = () => {
  return useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
  });
};

export const useLogout = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutApi,

    onSuccess: () => {
      queryClient.removeQueries({
        queryKey: ["currentUser"],
      });

      router.replace("/login");
      toast.success("Logged out successfully");
    },
  });
};
