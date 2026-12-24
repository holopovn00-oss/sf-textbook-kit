var a=number("a",-10,100,2);var b=number("b",-20,100,2);var c=number("c",-5,5,3);var d=number("d",0.01,99999,2);var e=number("e",-99,100,2);var f=number("f",0.01,999999,2);
if(!isFinite(a+b+c+d+e+f))return bad;
var k=a+b*c,p=NaN;if(k-e>0.000000001)p=d*100/(k-e);
if(out==="x")return fmt((k),3);
if(out==="y")return fmt((p),2);
if(out==="z")return fmt((100*(p/f-1)),2);
return bad;
