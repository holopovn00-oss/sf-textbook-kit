var a=number("a",0,300,2);var b=number("b",0,99999999,2);
if(!isFinite(a+b))return bad;
if(out==="x")return fmt((a+b),2);
if(out==="y")return fmt((300-a),2);
if(out==="z")return fmt((Math.max(300-a-b,0)),2);
if(out==="u")return fmt((Math.max(a+b-300,0)),2);
return bad;
