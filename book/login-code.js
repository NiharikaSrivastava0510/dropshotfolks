// Sign in with a 6-digit code sent to your email, shared by the booking and tournament pages.
// The club's Google script emails the code and, when it's right, hands the browser a sign-in for that
// (now email-confirmed) account. Codes only: if the script can't send one, the page says why (no sign-in links).
// throwaway "temporary inbox" services (also blocked by the database rules and the Google script)
window.DSF_DISPOSABLE = ["onldm.net","mailinator.com","mailinator.net","yopmail.com","yopmail.net","yopmail.fr","guerrillamail.com","guerrillamail.info","guerrillamail.net","guerrillamail.org","guerrillamailblock.com","sharklasers.com","grr.la","pokemail.net","spam4.me","10minutemail.com","10minutemail.net","10minutemail.co.uk","temp-mail.org","temp-mail.io","tempmail.com","tempmail.net","tempmailo.com","tempmail.plus","tmpmail.org","tmpmail.net","tmpeml.com","getnada.com","nada.email","dispostable.com","maildrop.cc","mailnesia.com","trashmail.com","trashmail.de","trashmail.net","mohmal.com","emailondeck.com","fakeinbox.com","throwawaymail.com","mintemail.com","mytemp.email","tempinbox.com","burnermail.io","inboxkitten.com","mail.tm","mail.gw","dropmail.me","10mail.org","emltmp.com","spamgourmet.com","mailpoof.com","moakt.com","tempr.email","discard.email","fexpost.com","fextemp.com","kzccv.com","qiott.com","wuuvo.com","cmail.club","linshiyouxiang.net","1secmail.com","1secmail.org","1secmail.net","txcct.com","zslsz.com","rteet.com","dpptd.com","bheps.com","mailcatch.com","spambox.us","tempail.com","luxusmail.org","mailtemp.uk","owlymail.com","laafd.com","vjuum.com","ezztt.com","icznn.com","knmcadibav.com"];
window.DSFThrowaway = email => DSF_DISPOSABLE.includes(String(email||"").split("@").pop().trim().toLowerCase());
window.DSFLogin = {
  async url(){
    if(this._u !== undefined) return this._u;
    try{ const d = await firebase.firestore().collection("config").doc("mail").get(); this._u = (d.exists && d.data().url) || null }catch{ this._u = null }
    return this._u;
  },
  async post(body){
    const u = await this.url(); if(!u) return {ok:false, setup:true, why:"no email script address saved in Club details"};
    try{ const r = await fetch(u, {method:"POST", body:JSON.stringify(body)}); const j = await r.json();
      return /only the organiser/i.test(j.error||"") ? {ok:false, setup:true, why:"the club email script is an older version without login codes"} : j }
    catch{ return {ok:false, error:"Couldn't reach the sign-in service. Check your connection and try again."} }
  },
  // returns {ok} when a code was emailed, or {ok:false, error}. Codes only: no sign-in links.
  async start(email){
    if(DSFThrowaway(email)) return {ok:false, error:"Please use your normal email address. Temporary inboxes can't be used."};
    const r = await this.post({login:"start", email});
    if(r.setup){ console.warn("Login codes:", r.why); return {ok:false, error:"Login codes aren't working right now (" + r.why + "). Please use Continue with Google, or try again later."} }
    return r;
  },
  async verify(email, code){
    const r = await this.post({login:"verify", email, code});
    if(!r.ok) return r;
    try{ await firebase.auth().signInWithEmailAndPassword(email, r.pw); return {ok:true} }
    catch{ return {ok:false, error:"Couldn't finish signing in. Ask for a new code."} }
  }
};
