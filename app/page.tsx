import Workspace from './workspace';
import TechnicianPortal from './technician-portal';
import {getChatGPTUser} from './chatgpt-auth';
import {technicianMemberships} from '../lib/technician-server';
export const dynamic='force-dynamic';
export default async function Page(){const user=await getChatGPTUser();if(user&&(await technicianMemberships(user.email,user.userId)).length)return <TechnicianPortal/>;return <Workspace/>}
