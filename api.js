
var API_URL="https://script.google.com/macros/s/AKfycbw-GF8dUpbo0D85vAfNU55f16FtE7qGndNh4CsVNKcJNoFRVsOFh9aBkI2yOEZl6Xv0NA/exec";
function apiRun(ok,no){return new Proxy({},{get:function(_,fn){
 if(fn==="withSuccessHandler")return function(f){return apiRun(f,no)};
 if(fn==="withFailureHandler")return function(f){return apiRun(ok,f)};
 return function(){var a=[].slice.call(arguments);
  fetch(API_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({fn:fn,args:a})}).then(function(r){return r.json()}).then(function(x){
   if(x.err!=null){if(no)no(new Error(x.err));return}
   var v=x.ok;if(fn==="getMyLink"&&typeof v==="string")v=location.origin+location.pathname+"?n="+encodeURIComponent(a[0])+"&k="+v.split("?k=")[1];
   if(ok)ok(v)
  }).catch(function(){if(no)no(new Error("النت فيه مشكلة، جرّب تاني"))})}
}})}
window.google={script:{run:apiRun()}};
