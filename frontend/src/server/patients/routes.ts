import 'server-only';
import { route,empty } from '../shared/route';
import { rpc } from '../shared/rpc';
export const home=route({roles:['patient'],schema:empty,handler:(_i,{client})=>rpc(client,'care_patient_home')});
export const doctorPatients=route({roles:['doctor'],schema:empty,handler:(_i,{client})=>rpc(client,'care_doctor_patients')});
export const doctorDashboard=route({roles:['doctor'],schema:empty,handler:(_i,{client})=>rpc(client,'care_doctor_dashboard')});
