import axios from "axios";

const API_URI = 'http://localhost:3000/api'

const API = axios.create({
  baseURL: API_URI,
  withCredentials: true,
});

export default API;