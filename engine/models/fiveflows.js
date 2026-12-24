var a=number("a",-1000000,99999999,2);var b=number("b",-1000000,99999999,2);var c=number("c",-1000000,99999999,2);var d=number("d",-1000000,99999999,2);var e=number("e",-1000000,99999999,2);
if(!isFinite(a+b+c+d+e))return bad;
var t=a+b+c+d+e,s=a/12000+b/13400+c/14800+d/16300+e/17900;
if(out==="x")return fmt((t),2);
if(out==="y")return fmt((t/5),2);
if(out==="z")return fmt((s*20),2);
if(out==="u")return fmt((t/744),2);
return bad;
