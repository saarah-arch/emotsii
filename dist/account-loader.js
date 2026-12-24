// The existing optional online account integration is loaded separately from the offline journal.
let accountModule;
function loadAccount(){
  if(!accountModule)accountModule=Promise.all([
    import('https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js'),
    import('./firebase-config.js')
  ]).then(([sdk,config])=>({sdk,...config})).catch(error=>{accountModule=null;throw error;});
  return accountModule;
}
export function observeAccount(callback){
  if(!navigator.onLine){callback(null);return;}
  loadAccount().then(({sdk,auth})=>sdk.onAuthStateChanged(auth,callback)).catch(()=>callback(null));
}
export async function signIn(){
  const {sdk,auth,provider}=await loadAccount();
  return sdk.signInWithPopup(auth,provider);
}
export async function signOutAccount(){
  const {sdk,auth}=await loadAccount();
  return sdk.signOut(auth);
}
