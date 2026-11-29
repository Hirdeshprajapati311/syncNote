const TOKEN_KEY = "syncnote_token";

export const authToken = {
  get: () => {
    if (typeof window === "undefined") return null;

    return sessionStorage.getItem(TOKEN_KEY);
  },

  set: (token: string) => {
    sessionStorage.setItem(TOKEN_KEY, token);
  },

  remove: () => {
    sessionStorage.removeItem(TOKEN_KEY);
  },
};
