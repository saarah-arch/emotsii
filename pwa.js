(() => {
  let installPrompt=null;
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();installPrompt=event;
  });
  window.addEventListener('appinstalled',()=>{installPrompt=null;});
  window.EmotsiiInstall={
    async request(){
      if(!installPrompt)return false;
      const prompt=installPrompt;installPrompt=null;
      await prompt.prompt();await prompt.userChoice;return true;
    },
    installed:()=>window.matchMedia('(display-mode: standalone)').matches
  };
  if('serviceWorker' in navigator && window.isSecureContext){
    window.addEventListener('load',()=>{
      navigator.serviceWorker.register('./service-worker.js').catch(error=>console.warn('Offline setup unavailable',error));
    });
  }
})();
