var a=number("a",-10,100,2);var b=number("b",-100,100,2);var c=number("c",-5,5,3);
if(!isFinite(a+b+c))return bad;
if(out==="x")return fmt((b-a),2);
if(out==="y")return fmt(((b-a)*c),2);
if(out==="z")return fmt((a+(b-a)*c),2);
return bad;
