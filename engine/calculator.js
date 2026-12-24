/* Calculations are local to an AcroForm. All arguments and results are plain text or numbers. */
function compute(out, value) {
  var bad = "\u2014";
  function number(key,lo,hi,places) {
    var r=value(key);
    if (r===undefined || r===null) return NaN;
    var s=String(r).replace(/^\s+|\s+$/g,"").replace(/\u2212/g,"-").replace(/,/g,".");
    if (!/^[+\-]?(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:\.\d+)?$/.test(s)) return NaN;
    s=s.replace(/[ \u00a0\u202f]/g,"");
    if(s.indexOf(".")>=0 && s.split(".")[1].length>places) return NaN;
    var n=Number(s);
    return isFinite(n)&&n>=lo&&n<=hi?n:NaN;
  }
  function qty(key,min) {return number(key,min,999999,0)}
  function cents(key,min) {return Math.round(number(key,min,999999.99,2)*100)}
  function fmt(x,d) {
    if (!isFinite(x) || Math.abs(x)>999999999999.99) return bad;
    var a=Math.pow(10,d);
    var n=Math.floor(Math.abs(x)*a+0.50000001);
    var s=String(Math.floor(n/a)), b="";
    while(s.length>3){b=" "+s.substr(s.length-3)+b;s=s.substr(0,s.length-3)}
    return (n && x<0?"-":"")+s+b+(d?","+("00"+String(n%a)).slice(-d):"");
  }
  var q,p,z,d,g,c,t,a,b,x,ret,rate,diff,fee,n1,n2;
  /* MODEL */
}
