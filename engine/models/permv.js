var a=number("a",1,999999,2);var b=number("b",0,100,2);var c=number("c",-99,99,2);var d=number("d",0,50,0);
if(!isFinite(a+b+c+d))return bad;
if(b<=c)return bad;var p=100*a/(b-c);
if(out==="x")return fmt((p),2);
if(out==="y")return fmt((p/Math.pow(1+b/100,d)),2);
return bad;
