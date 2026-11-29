import { ApiRoutes } from "@/utils/apiRoutes";
import { axiosInstance } from "@/utils/axiosInstance";
import { authToken } from "@/utils/authToken";

export const loginApi = async (data: { email: string; password: string }) => {
  const response = await axiosInstance.post(ApiRoutes.AUTH.LOGIN, data);

  authToken.set(response.data.token);

  return response.data;
};

export const registerApi = async (data: {
  fullName: string;
  email: string;
  password: string;
}) => {
  const response = await axiosInstance.post(ApiRoutes.AUTH.REGISTER, {
    name: data.fullName,
    email: data.email,
    password: data.password,
  });

  authToken.set(response.data.token);

  return response.data;
};

export const getCurrentUser = async () => {
  const response = await axiosInstance.get("/api/user");

  return response.data;
};

export const logoutApi = async () => {
  const response = await axiosInstance.post(ApiRoutes.AUTH.LOGOUT);

  authToken.remove();

  return response.data;
};
