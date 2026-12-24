var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0,100,2);var d=number("d",0,99999999,2);
if(!isFinite(a+b+c+d))return bad;
if(a+b<=0)return bad;var k=c*(a+b+d)/100;
if(out==="x")return fmt((k-a),2);
if(out==="y")return fmt((b*-1+(a+b+d-k)),2);
return bad;
