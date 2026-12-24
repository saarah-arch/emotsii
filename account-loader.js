// The existing optional online account integration is loaded separately from the offline journal.
let accountModule,stopObserver;
function loadAccount(){
  if(!accountModule)accountModule=Promise.all([
    import('https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js'),
    import('./firebase-config.js')
  ]).then(([sdk,config])=>({sdk,...config})).catch(error=>{accountModule=null;throw error;});
  return accountModule;
}
export function observeAccount(callback){
  if(stopObserver){stopObserver();stopObserver=null;}
  if(!navigator.onLine){callback(null,{unavailable:true});return;}
  loadAccount().then(({sdk,auth})=>{stopObserver=sdk.onAuthStateChanged(auth,callback);}).catch(()=>callback(null,{unavailable:true}));
}
export async function signIn(){
  const {sdk,auth,provider}=await loadAccount();
  return sdk.signInWithPopup(auth,provider);
}
export async function signOutAccount(){
  const {sdk,auth}=await loadAccount();
  return sdk.signOut(auth);
}
