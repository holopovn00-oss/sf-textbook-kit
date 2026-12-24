var a=number("a",0,100,2);var b=number("b",0,100,2);var c=number("c",0,100,2);var d=number("d",-1,1,3);
if(!isFinite(a+b+c+d))return bad;
var xw=a*b/100,yw=(1-a/100)*c,s=xw*xw+yw*yw,cv=2*xw*yw*d,v=Math.max(0,s+cv);
if(out==="x")return fmt((s),2);
if(out==="y")return fmt((cv),2);
if(out==="z")return fmt((v),2);
if(out==="u")return fmt((Math.sqrt(v)),2);
if(out==="v")return fmt((xw+yw),2);
return bad;
