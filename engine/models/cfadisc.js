var a=number("a",0.01,99999999,2);var b=number("b",0,99999999,2);var c=number("c",1,3660,0);
if(!isFinite(a+b+c))return bad;
if(out==="x")return fmt((b-a),2);
if(out==="y")return fmt((100*(b-a)/a),2);
if(out==="z")return fmt((36500*(b-a)/a/c),2);
return bad;
