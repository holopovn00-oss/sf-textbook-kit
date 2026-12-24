var a=number("a",0,100,2);var b=number("b",0,100,2);var c=number("c",0,100,2);var d=number("d",0,100,2);
if(!isFinite(a+b+c+d))return bad;
var n=a+b+c+d;if(n<=0)return bad;var k=(16*a+10*b+8*c+11*d)/n,i=25*a/n,j=7*b/n,m=c/n,o=20*d/n,s=Math.sqrt(i*i+j*j+m*m+o*o+.4*i*j+.2*i*o+.6*j*m+.2*j*o);
if(out==="x")return fmt((k),2);
if(out==="y")return fmt((s),2);
if(out==="z")return fmt((i+j+m+o),2);
if(out==="u")return fmt((k-2*s),2);
if(out==="v")return fmt(((k-8)/s),2);
return bad;
