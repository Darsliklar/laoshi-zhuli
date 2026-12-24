/* 🔐 clickjacking: xodim sahifasini faqat shu saytning o'zi ichiga joylashtirish mumkin (CSP inline skriptni taqiqlagan sahifalar uchun) */
(function(){
  if(window.top === window.self) return;
  try{ if(window.top.location.origin === location.origin) return; }catch(e){}
  document.documentElement.style.display = 'none';
  try{ window.top.location.replace(location.href); }catch(e){}
})();
