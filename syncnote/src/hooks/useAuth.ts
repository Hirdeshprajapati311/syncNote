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

  return useMutation({
    mutationFn: registerApi,

    onSuccess: (data) => {
      toast.success(data.message || "Account created successfully!");

      router.push("/login");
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
  return useMutation({
    mutationFn: loginApi,
    onSuccess: () => {
      router.push("/");
      toast.success("Login Success");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

export const useGetUser = () => {
  return useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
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
    },
  });
};
