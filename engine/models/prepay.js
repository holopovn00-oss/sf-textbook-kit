var a=number("a",0.01,99999999,2);var b=number("b",0,100,2);var c=number("c",0,100,2);var d=number("d",0,100,2);
if(!isFinite(a+b+c+d))return bad;
var u=1-b/100,h=1+u*(.8+u*(.6+u*(.4+u*.2)));
if(out==="x")return fmt((h),2);
if(out==="y")return fmt((a*(c-d)*(3-h)/100),2);
return bad;
