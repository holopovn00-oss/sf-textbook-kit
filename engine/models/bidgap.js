var a=number("a",0.01,100000,2);var b=number("b",0.01,100000,2);var c=number("c",1,100000,0);
if(!isFinite(a+b+c))return bad;
if(b<=a||(b-a)*c>=1e9)return bad;
if(out==="x")return fmt((b-a),2);
if(out==="y")return fmt((200*(b-a)/(a+b)),3);
if(out==="z")return fmt(((b-a)*c),2);
return bad;
