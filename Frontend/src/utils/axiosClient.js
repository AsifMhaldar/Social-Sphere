import axios from "axios"

const axiosClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,   // ✅ must be true for cookies
    // NOTE: do NOT hard-code Content-Type here. axios auto-sets
    // application/json for objects, and letting it stay unset lets
    // FormData uploads get the proper multipart boundary.
}); 


export default axiosClient;
