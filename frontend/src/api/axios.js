import axios from "axios";

const API_URI = 'https://krikbuzz-live-1-mc6i.onrender.com/api'

const API = axios.create({
  baseURL: API_URI,
  withCredentials: true,
});

export default API;