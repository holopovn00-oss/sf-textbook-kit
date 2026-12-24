var a=number("a",0.1,100000,2);var b=number("b",0,100,3);var c=number("c",0,300,0);var d=number("d",0,300,0);var e=number("e",1,10,0);
if(!isFinite(a+b+c+d+e))return bad;
if(e!=1&&e!=10)return bad;var w=a*b/100,p=10;if(a<=60)p=25.789-.263*a;var x=Number(c>=3)+Number(d>=3)+Number(b+1e-9>=p)+Number(w>=3-1e-9),y=Number(c>=1)+Number(d>=1)+Number(b>=e)+Number(w>=2-1e-9);
if(out==="x")return fmt((w),3);
if(out==="y")return fmt((p),3);
if(out==="z")return fmt((x),0);
if(out==="u")return fmt((y),0);
return bad;
