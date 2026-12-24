var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",1,100,0);
if(!isFinite(a+b+c))return bad;
if(a<=0||a<b*c)return bad;
if(out==="x")return fmt((25000*c/a),2);
if(out==="y")return fmt((a-b*c),2);
if(out==="z")return fmt((250-(a-b*c)/(c*100)),2);
return bad;
