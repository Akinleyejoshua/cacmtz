// prepare and configure an axios instance 
import axios from "axios";

// Resolves baseURL safely:
// In the browser, relative "/api" ensures requests always target the current host/port, avoiding CORS and port mismatches.
const getBaseURL = () => {
    if (typeof window !== "undefined") {
        const envUrl = process.env.NEXT_PUBLIC_API_URL;
        // If envUrl is missing or points to another localhost port or relative path, use same-origin "/api"
        if (!envUrl || envUrl.startsWith("/") || envUrl.includes("localhost:")) {
            return "/api";
        }
        return envUrl;
    }
    return process.env.NEXT_PUBLIC_API_URL || "/api";
};

const request = axios.create({
    baseURL: getBaseURL(),
    headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.NEXT_PUBLIC_API_TOKEN || ""}`,
        "Accept": "*"
    },
}); 

request.interceptors.response.use(
    (response) => response,
    (error) => {
        throw error;
    }
); 

export default request;