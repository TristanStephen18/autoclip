import axios from "axios";
import { backendPrefix } from "../../confg";

export async function deleteJob (jobId: string){
    try{ 
        await axios.delete(`${backendPrefix}/api/jobs/${jobId}`, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        })
        return "success";
    }catch(error){
        return "error";
    }
}