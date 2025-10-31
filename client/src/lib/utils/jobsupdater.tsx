import axios from "axios";
import { backendPrefix } from "../../confg";

export async function updateJob (jobId: string, payload: any, refetchFunction: ()=>void){
    try{
        await axios.put(`${backendPrefix}/api/job/${jobId}`, {
            payload
        }, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        })
        refetchFunction();
        return "success";
    }catch(error: any){
        return "error";
    }
}