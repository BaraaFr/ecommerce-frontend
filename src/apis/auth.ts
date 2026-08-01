import axiosInstance from "../lib/http"

const loginJwt = async ({
    email,
    password
}:{
    email: string;
    password: string;
}): Promise<any> => {
    try {
        const response = await axiosInstance.post("/users/login", {
            email,
            password
        })
        return response.data.data
    } catch (error: any) {
        throw new Error(error.response.data.message || error.message || "Login failed");
    }
}

export { loginJwt };
