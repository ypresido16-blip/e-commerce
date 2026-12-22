export const API_URL = "https://e-commerce-9jtc.onrender.com";

const USER_TOKEN_KEY = "hoa-user-token";
const USER_DATA_KEY = "hoa-user";
const ADMIN_TOKEN_KEY = "hoa-admin-token";
const ADMIN_DATA_KEY = "hoa-admin";

const readJSON = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const getStoredUserToken = () => {
  try {
    return localStorage.getItem(USER_TOKEN_KEY) || "";
  } catch {
    return "";
  }
};

export const getStoredUser = () => readJSON(USER_DATA_KEY);

export const saveUserSession = (token, user) => {
  try {
    localStorage.setItem(USER_TOKEN_KEY, token);
    localStorage.setItem(USER_DATA_KEY, JSON.stringify(user));
  } catch {
    // ignore storage quota errors
  }
};

export const clearUserSession = () => {
  try {
    localStorage.removeItem(USER_TOKEN_KEY);
    localStorage.removeItem(USER_DATA_KEY);
  } catch {
    // ignore storage errors
  }
};

export const getStoredAdminToken = () => {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY) || "";
  } catch {
    return "";
  }
};

export const getStoredAdmin = () => readJSON(ADMIN_DATA_KEY);

export const saveAdminSession = (token, admin) => {
  try {
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
    localStorage.setItem(ADMIN_DATA_KEY, JSON.stringify(admin));
  } catch {
    // ignore storage quota errors
  }
};

export const clearAdminSession = () => {
  try {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_DATA_KEY);
  } catch {
    // ignore storage errors
  }
};
