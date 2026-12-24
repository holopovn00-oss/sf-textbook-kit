var a=number("a",0.01,99999999,2);var b=number("b",0.01,99999999,2);var c=number("c",1,999999,0);
if(!isFinite(a+b+c))return bad;
if(b<a)return bad;
if(out==="x")return fmt((b-a),2);
if(out==="y")return fmt((200*(b-a)/(a+b)),3);
if(out==="z")return fmt(((b-a)*c),2);
return bad;
