
"use client";

import { useGetUser } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";
import axios from "axios";

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();

  const { data: user, isLoading, isError, error } = useGetUser();

  const isUnauthorized =
    axios.isAxiosError(error) &&
    error.response?.status === 401;

  useEffect(() => {
    if (!isLoading && (isUnauthorized || (!isError && !user))) {
      router.replace("/login");
    }
  }, [isLoading, isUnauthorized, isError, user, router]);

  if (isLoading) {
    return <div>Checking authentication...</div>;
  }

  if (isUnauthorized || (!isError && !user)) {
    return null;
  }

  if (isError) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Unable to verify your session. Please try again.
      </div>
    );
  }

  return children;
};

export default AuthProvider;
