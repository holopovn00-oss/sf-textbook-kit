var a=number("a",-100000,100000,2);var b=number("b",0,100000,2);var c=number("c",0,100000,3);var d=number("d",0,99,2);var e=number("e",0,100000,2);var f=number("f",-100000,100000,2);
if(!isFinite(a+b+c+d+e+f))return bad;
var p=c*100/(100-d),v=b+p,u=a+e+f-v;if(u< -0.00000001)return bad;
if(out==="x")return fmt((a-b+f),2);
if(out==="y")return fmt((p),2);
if(out==="z")return fmt((Math.max(0,u)),2);
return bad;
