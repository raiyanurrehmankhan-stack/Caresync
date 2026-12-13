export class BackendError extends Error {
 constructor(readonly status:number,readonly code:string,message:string){super(message);}
}
let csrfToken:string|undefined;
export async function backendRequest<T>(path:string,method='GET',body?:unknown):Promise<T>{
 if(!path.startsWith('/')||path.startsWith('//')||path.includes('..'))throw new Error('Invalid backend path.');
 const headers:Record<string,string>={Accept:'application/json'};
 if(method!=='GET'){
  if(!csrfToken){const response=await fetch('/api/v1/auth/csrf',{credentials:'same-origin',cache:'no-store'});
   if(!response.ok)throw new Error('Could not initialise secure request.');
   const data=await response.json();csrfToken=data.token;}
  headers['Content-Type']='application/json';headers['X-CSRF-Token']=csrfToken??'';
 }
 const response=await fetch(`/api/v1${path}`,{method,headers,credentials:'same-origin',cache:'no-store',
  ...(body===undefined?{}:{body:JSON.stringify(body)})});
 const payload=await response.json();
 if(!response.ok)throw new BackendError(response.status,payload.error?.code??'REQUEST_FAILED',payload.error?.message??'Request failed.');
 return payload.data as T;
}
