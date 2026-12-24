var a=number("a",1,99999999,2);var b=number("b",0,40,2);var c=number("c",1,360,0);
if(!isFinite(a+b+c))return bad;
var i=b/1200,q=a/c;if(i>0)q=a*i/(1-Math.pow(1+i,-c));
if(out==="x")return fmt((q),2);
if(out==="y")return fmt((q*c),2);
if(out==="z")return fmt((q*c-a),2);
return bad;
