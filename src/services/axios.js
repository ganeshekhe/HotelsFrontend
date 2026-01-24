
// import axios from "axios";
// import store from "../app/store";
// import { logout, setAccessToken } from "../features/auth/authSlice";

// const api = axios.create({
//   baseURL: "http://localhost:5000/api",
//   withCredentials: true, // 🔥 refresh token cookie
// });

// /* =========================
//    REQUEST INTERCEPTOR
// ========================= */
// api.interceptors.request.use(
//   (config) => {
//     let savedAuth = null;
//     let savedTenant = null;

//     try {
//       savedAuth = JSON.parse(localStorage.getItem("auth"));
//     } catch {
//       savedAuth = null;
//     }

//     try {
//       savedTenant = JSON.parse(localStorage.getItem("tenant"));
//     } catch {
//       savedTenant = null;
//     }

//     const token = savedAuth?.accessToken;

//     // 🔐 Authorization Header
//     if (token) {
//       config.headers = config.headers || {};
//       config.headers.Authorization = `Bearer ${token}`;
//     }

//     // 🏢 Multi-Tenant Header
//     if (savedTenant?._id) {
//       config.headers = config.headers || {};
//       config.headers["x-tenant-id"] = savedTenant._id;
//     }

//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// /* =========================
//    RESPONSE INTERCEPTOR
// ========================= */
// api.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     const originalRequest = error.config;

//     const isTokenExpired =
//       error.response?.status === 401 &&
//       error.response?.data?.message === "TOKEN_EXPIRED";

//     // 🔁 Refresh ONLY when token expired
//     if (
//       isTokenExpired &&
//       !originalRequest?._retry &&
//       !originalRequest?.url?.includes("/auth/refresh")
//     ) {
//       originalRequest._retry = true;

//       try {
//         const res = await api.get("/auth/refresh");
//         const newAccessToken = res.data.accessToken;

//         // 🔄 Redux update
//         store.dispatch(setAccessToken(newAccessToken));

//         // 💾 LocalStorage sync
//         const oldAuth = JSON.parse(localStorage.getItem("auth")) || {};
//         localStorage.setItem(
//           "auth",
//           JSON.stringify({
//             ...oldAuth,
//             accessToken: newAccessToken,
//           })
//         );

//         // 🔐 Retry original request safely
//         originalRequest.headers = originalRequest.headers || {};
//         originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

//         return api(originalRequest);
//       } catch (err) {
//         // ❌ Refresh failed → force logout
//         store.dispatch(logout());
//         localStorage.removeItem("auth");
//         localStorage.removeItem("tenant");

//         // 🔥 CLEAR AXIOS HEADERS
//         delete api.defaults.headers.common.Authorization;
//         delete api.defaults.headers.common["x-tenant-id"];

//         return Promise.reject(err);
//       }
//     }

//     return Promise.reject(error);
//   }
// );

// export default api;
// import axios from "axios";
// import store from "../app/store";
// import { logout, setAccessToken } from "../features/auth/authSlice";

// /* =========================
//    BASE AXIOS INSTANCE
// ========================= */
// const api = axios.create({
//   // 🔥 ENV BASED URL (Local + Render)
//   baseURL: import.meta.env.VITE_API_BASE_URL + "/api",
//   withCredentials: true, // 🔐 refresh token cookie
// });

// /* =========================
//    REQUEST INTERCEPTOR
// ========================= */
// api.interceptors.request.use(
//   (config) => {
//     let savedAuth = null;
//     let savedTenant = null;

//     try {
//       savedAuth = JSON.parse(localStorage.getItem("auth"));
//     } catch {
//       savedAuth = null;
//     }

//     try {
//       savedTenant = JSON.parse(localStorage.getItem("tenant"));
//     } catch {
//       savedTenant = null;
//     }

//     const token = savedAuth?.accessToken;

//     // 🔐 Authorization Header
//     if (token) {
//       config.headers = config.headers || {};
//       config.headers.Authorization = `Bearer ${token}`;
//     }

//     // 🏢 Multi-Tenant Header
//     if (savedTenant?._id) {
//       config.headers = config.headers || {};
//       config.headers["x-tenant-id"] = savedTenant._id;
//     }

//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// /* =========================
//    RESPONSE INTERCEPTOR
// ========================= */
// api.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     const originalRequest = error.config;

//     const isTokenExpired =
//       error.response?.status === 401 &&
//       error.response?.data?.message === "TOKEN_EXPIRED";

//     // 🔁 Refresh ONLY when token expired
//     if (
//       isTokenExpired &&
//       !originalRequest?._retry &&
//       !originalRequest?.url?.includes("/auth/refresh")
//     ) {
//       originalRequest._retry = true;

//       try {
//         const res = await api.get("/auth/refresh");
//         const newAccessToken = res.data.accessToken;

//         // 🔄 Redux update
//         store.dispatch(setAccessToken(newAccessToken));

//         // 💾 LocalStorage sync
//         const oldAuth = JSON.parse(localStorage.getItem("auth")) || {};
//         localStorage.setItem(
//           "auth",
//           JSON.stringify({
//             ...oldAuth,
//             accessToken: newAccessToken,
//           })
//         );

//         // 🔐 Retry original request
//         originalRequest.headers = originalRequest.headers || {};
//         originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

//         return api(originalRequest);
//       } catch (err) {
//         // ❌ Refresh failed → force logout
//         store.dispatch(logout());
//         localStorage.removeItem("auth");
//         localStorage.removeItem("tenant");

//         // 🔥 Clear axios headers
//         delete api.defaults.headers.common.Authorization;
//         delete api.defaults.headers.common["x-tenant-id"];

//         return Promise.reject(err);
//       }
//     }

//     return Promise.reject(error);
//   }
// );

// export default api;
import axios from "axios";
import store from "../app/store";
import { logout, setAccessToken } from "../features/auth/authSlice";

/* =========================
   BASE AXIOS INSTANCE
========================= */
const api = axios.create({
  // 🔥 ENV BASED URL (Local + Render)
  baseURL: import.meta.env.VITE_API_BASE_URL + "/api",
  withCredentials: true, // 🔐 refresh token cookie
});

/* =========================
   REQUEST INTERCEPTOR
========================= */
api.interceptors.request.use(
  (config) => {
    let savedAuth = null;
    let savedTenant = null;

    try {
      savedAuth = JSON.parse(localStorage.getItem("auth"));
    } catch {
      savedAuth = null;
    }

    try {
      savedTenant = JSON.parse(localStorage.getItem("tenant"));
    } catch {
      savedTenant = null;
    }

    const token = savedAuth?.accessToken;

    // 🔐 Authorization Header
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    // 🏢 Multi-Tenant Header
    if (savedTenant?._id) {
      config.headers = config.headers || {};
      config.headers["x-tenant-id"] = savedTenant._id;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* =========================
   RESPONSE INTERCEPTOR
========================= */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    const isTokenExpired =
      error.response?.status === 401 &&
      error.response?.data?.message === "TOKEN_EXPIRED";

    // 🔁 Refresh ONLY when token expired
    if (
      isTokenExpired &&
      !originalRequest?._retry &&
      !originalRequest?.url?.includes("/auth/refresh")
    ) {
      originalRequest._retry = true;

      try {
        const res = await api.get("/auth/refresh");
        const newAccessToken = res.data.accessToken;

        // 🔄 Redux update
        store.dispatch(setAccessToken(newAccessToken));

        // 💾 LocalStorage sync
        const oldAuth = JSON.parse(localStorage.getItem("auth")) || {};
        localStorage.setItem(
          "auth",
          JSON.stringify({
            ...oldAuth,
            accessToken: newAccessToken,
          })
        );

        // 🔐 Retry original request
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        return api(originalRequest);
      } catch (err) {
        // ❌ Refresh failed → force logout
        store.dispatch(logout());
        localStorage.removeItem("auth");
        localStorage.removeItem("tenant");

        // 🔥 Clear axios default headers
        delete api.defaults.headers.common.Authorization;
        delete api.defaults.headers.common["x-tenant-id"];

        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
