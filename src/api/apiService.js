import axiosInstance from "./axiosInstance";

const apiService = async (
    httpMethod,
    url,
    reqBody,
    reqHeader,
    timeout = 10000
) => {
    const reqConfig = {
        method: httpMethod,
        url,
        data: reqBody,
        headers: reqHeader,
        timeout
    }

    try {
        const response = await axiosInstance(reqConfig)
        return response
    } catch (err) {
        return err
    }
}

export default apiService