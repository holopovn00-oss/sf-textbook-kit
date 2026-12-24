var a=number("a",-10000000,99999999,2);var b=number("b",0.01,99999999,2);var c=number("c",0,99999999,2);
if(!isFinite(a+b+c))return bad;
if(a>b||c>b-a+1e-7)return bad;var t=c/a;if(a<=0)t=NaN;
if(out==="x")return fmt((a/b*100),2);
if(out==="y")return fmt((b-a),2);
if(out==="z")return fmt((t),3);
return bad;
