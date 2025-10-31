import axios from "axios";
import { backendPrefix } from "../../confg";

export const startJob = async (jobId: string) => {
  try {
    await axios.post(
      `${backendPrefix}/api/jobs/${jobId}/start`,
      {},
      { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
    );
    return "success";
  } catch (error: any) {
    return "error";
  }
};
