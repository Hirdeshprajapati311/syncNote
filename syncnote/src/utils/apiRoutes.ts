export const ApiRoutes = {
  AUTH: {
    LOGIN: "/api/v1/auth/login",
    REGISTER: "/api/v1/auth/register",
    LOGOUT: "/api/v1/auth/logout",
  },

  NOTE: {
    GET_ALL: "/api/v1/notes",
    GET: (id: string) => `/api/v1/notes/${id}`,
    CREATE: "/api/v1/notes",
    UPDATE: (id: string) => `/api/v1/notes/${id}`,
    DELETE: (id: string) => `/api/v1/notes/${id}`,

    // AI
    SUMMARIZE: (id: string) => `/api/v1/notes/${id}/summarize`,
    ASK: (id: string) => `/api/v1/notes/${id}/ask`,

    // Shared

    SHARE: (id: string) => `/api/v1/notes/${id}/shares`,
    GET_LINK: (id: string) => `/api/v1/notes/${id}/shares`,
    REVOKE_LINK: (noteId: string, shareId: string) =>
      `/api/v1/notes/${noteId}/shares/${shareId}`,
  },

  SHARED: (token: string) => `/api/v1/shared/${token}`,
};
