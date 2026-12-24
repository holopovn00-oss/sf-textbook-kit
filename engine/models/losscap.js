var a=number("a",0.01,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0.01,100,2);
if(!isFinite(a+b+c))return bad;
if(b>a)return bad;var v=Math.min(a,(a-b)*100/c);
if(out==="x")return fmt((a-b),2);
if(out==="y")return fmt((v),2);
if(out==="z")return fmt((v*100/a),2);
return bad;
