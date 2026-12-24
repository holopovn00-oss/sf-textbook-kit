var a=number("a",0.01,100000000,2);var b=number("b",0,100000000,2);var c=number("c",0,100000000,2);
if(!isFinite(a+b+c))return bad;
var z=a+b-c;if(Math.abs(z/a)>=1e9)return bad;
if(out==="x")return fmt((b-c),2);
if(out==="y")return fmt((z),2);
if(out==="z")return fmt((z/a),3);
return bad;
