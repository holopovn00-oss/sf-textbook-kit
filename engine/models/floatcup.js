var a=number("a",-30,100,2);var b=number("b",-20,50,2);var c=number("c",0,100,2);var d=number("d",0,100,2);
if(!isFinite(a+b+c+d))return bad;
if(c>d)return bad;var u=Math.min(d,Math.max(c,a+b));
if(out==="x")return fmt((u),2);
if(out==="y")return fmt((u*900/365),2);
return bad;
