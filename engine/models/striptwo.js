var a=number("a",-50,100,3);var b=number("b",0,100,2);var c=number("c",0.01,500,2);
if(!isFinite(a+b+c))return bad;
var v=c-b/(1+a/100),z=100+b;if(v<=0.00000001)return bad;var t=z/v;
if(out==="x")return fmt((v),3);
if(out==="y")return fmt((100*(Math.sqrt(t)-1)),3);
if(out==="z")return fmt((100*(t/(1+a/100)-1)),3);
return bad;
