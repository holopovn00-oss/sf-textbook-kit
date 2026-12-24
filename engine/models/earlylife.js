var a=number("a",0.01,100000,2);var b=number("b",0,50,2);var c=number("c",1,30,0);var d=number("d",0,100,2);
if(!isFinite(a+b+c+d))return bad;
var p=a*Math.pow(1+b/100,c),q=a*d/100;
if(out==="x")return fmt((p),2);
if(out==="y")return fmt((q),2);
if(out==="z")return fmt((a-q),2);
if(out==="u")return fmt((p-a),2);
if(out==="v")return fmt((p-q),2);
return bad;
