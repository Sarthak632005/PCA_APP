document.getElementById("runBtn").addEventListener("click", runPCA);

function runPCA(){

let raw = document.getElementById("dataInput").value.trim().split("\n");
let X = raw.map(r => r.split(",").map(Number));
let N = X.length;

// --------------------
// MEAN
// --------------------
let mean = [0,0];
X.forEach(p=>{
    mean[0]+=p[0];
    mean[1]+=p[1];
});
mean[0]/=N;
mean[1]/=N;

let Xc = X.map(p=>[p[0]-mean[0], p[1]-mean[1]]);

// --------------------
// COVARIANCE
// --------------------
let sxx=0, syy=0, sxy=0;

Xc.forEach(p=>{
    sxx+=p[0]*p[0];
    syy+=p[1]*p[1];
    sxy+=p[0]*p[1];
});

sxx/=(N-1);
syy/=(N-1);
sxy/=(N-1);

let S = [
    [sxx, sxy],
    [sxy, syy]
];

// --------------------
// EIGENVALUES
// --------------------
let a=sxx, b=sxy, d=syy;
let trace=a+d;
let det=a*d-b*b;

let lambda1=(trace+Math.sqrt(trace*trace-4*det))/2;
let lambda2=(trace-Math.sqrt(trace*trace-4*det))/2;

// --------------------
// EIGENVECTORS
// --------------------
let e1;
if(b!==0){
    e1=[lambda1-d,b];
}else{
    e1=[1,0];
}
let norm=Math.sqrt(e1[0]*e1[0]+e1[1]*e1[1]);
e1=[e1[0]/norm,e1[1]/norm];

let e2=[-e1[1],e1[0]];

// --------------------
// PROJECTION
// --------------------
let projections=Xc.map(p=>p[0]*e1[0]+p[1]*e1[1]);

// --------------------
// PROFESSIONAL PCA PLOT
// --------------------

let xs = X.map(p=>p[0]);
let ys = X.map(p=>p[1]);

let minX = Math.min(...xs)-2;
let maxX = Math.max(...xs)+2;
let minY = Math.min(...ys)-2;
let maxY = Math.max(...ys)+2;

// ---- PC1 line (infinite)
let t = [-10,10];
let pc1x = t.map(v => mean[0] + v*e1[0]);
let pc1y = t.map(v => mean[1] + v*e1[1]);

// ---- Projection points (back to full space)
let projectedPoints = projections.map(val=>[
    mean[0] + val*e1[0],
    mean[1] + val*e1[1]
]);

// ---- Mean-centered axes (new coordinate system)
let axisLength = 5;

let meanXAxis = {
    x:[mean[0]-axisLength, mean[0]+axisLength],
    y:[mean[1], mean[1]],
    mode:'lines',
    line:{dash:'dot'},
    name:"Mean X'"
};

let meanYAxis = {
    x:[mean[0], mean[0]],
    y:[mean[1]-axisLength, mean[1]+axisLength],
    mode:'lines',
    line:{dash:'dot'},
    name:"Mean Y'"
};



Plotly.newPlot('plot', [

{
    x: xs,
    y: ys,
    mode:'markers+text',
    text: xs.map((_,i)=>"X"+(i+1)),
    textposition:'top center',
    name:'Original Data'
},

{
    x:[mean[0]],
    y:[mean[1]],
    mode:'markers+text',
    text:['Mean'],
    textposition:'bottom right',
    marker:{size:12},
    name:'Mean'
},

meanXAxis,
meanYAxis,

{
    x: pc1x,
    y: pc1y,
    mode:'lines',
    name:'PC1 (e1 direction)'
},

{
    x: projectedPoints.map(p=>p[0]),
    y: projectedPoints.map(p=>p[1]),
    mode:'markers+text',
    text: projectedPoints.map((_,i)=>"P"+(i+1)),
    textposition:'bottom center',
    name:'Projections'
},


], {

title:'Geometric Interpretation of PCA',

xaxis:{
    title:'Original X Axis',
    range:[minX,maxX],
    zeroline:true
},

yaxis:{
    title:'Original Y Axis',
    range:[minY,maxY],
    scaleanchor:"x"
},

showlegend:true

});

// ========================
// COMPLETE NOTEBOOK DERIVATION
// ========================

let html = "";

// -------- MEAN --------

let sumX = X.map(p=>p[0]).join("+");
let sumY = X.map(p=>p[1]).join("+");

let totalX = X.reduce((acc,p)=>acc+p[0],0);
let totalY = X.reduce((acc,p)=>acc+p[1],0);

html += "<h3>Step 1: Mean</h3>";

html += "$$\\bar{X} = \\frac{\\sum_{i=1}^{N} X_i}{N}$$";
html += "$$= \\frac{" + sumX + "}{" + N + "}$$";
html += "$$= \\frac{" + totalX + "}{" + N + "}$$";
html += "$$= " + mean[0].toFixed(4) + "$$";

html += "$$\\bar{Y} = \\frac{\\sum_{i=1}^{N} Y_i}{N}$$";
html += "$$= \\frac{" + sumY + "}{" + N + "}$$";
html += "$$= \\frac{" + totalY + "}{" + N + "}$$";
html += "$$= " + mean[1].toFixed(4) + "$$";


// -------- COVARIANCE --------

html += "<h3>Step 2: Covariance Matrix</h3>";

// Cov(X,X)
let squaresX = Xc.map(p=>"(" + p[0].toFixed(3) + ")^2").join("+");
let expandedX = Xc.map(p=>(p[0]*p[0]).toFixed(3)).join("+");
let sumSquaresX = Xc.reduce((acc,p)=>acc+p[0]*p[0],0).toFixed(4);

html += "$$\\text{Cov}(X,X)=\\frac{1}{N-1}\\sum (X_i-\\bar{X})^2$$";
html += "$$= \\frac{1}{" + (N-1) + "}[" + squaresX + "]$$";
html += "$$= \\frac{1}{" + (N-1) + "}[" + expandedX + "]$$";
html += "$$= \\frac{" + sumSquaresX + "}{" + (N-1) + "}$$";
html += "$$= " + sxx.toFixed(6) + "$$";

// Cov(Y,Y)
let squaresY = Xc.map(p=>"(" + p[1].toFixed(3) + ")^2").join("+");
let expandedY = Xc.map(p=>(p[1]*p[1]).toFixed(3)).join("+");
let sumSquaresY = Xc.reduce((acc,p)=>acc+p[1]*p[1],0).toFixed(4);

html += "$$\\text{Cov}(Y,Y)=\\frac{1}{N-1}\\sum (Y_i-\\bar{Y})^2$$";
html += "$$= \\frac{1}{" + (N-1) + "}[" + squaresY + "]$$";
html += "$$= \\frac{1}{" + (N-1) + "}[" + expandedY + "]$$";
html += "$$= \\frac{" + sumSquaresY + "}{" + (N-1) + "}$$";
html += "$$= " + syy.toFixed(6) + "$$";

// Cov(X,Y)
let crossTerms = Xc.map(p=>"(" + p[0].toFixed(3) + ")(" + p[1].toFixed(3) + ")").join("+");
let expandedXY = Xc.map(p=>(p[0]*p[1]).toFixed(3)).join("+");
let sumCross = Xc.reduce((acc,p)=>acc+p[0]*p[1],0).toFixed(4);

html += "$$\\text{Cov}(X,Y)=\\frac{1}{N-1}\\sum (X_i-\\bar{X})(Y_i-\\bar{Y})$$";
html += "$$= \\frac{1}{" + (N-1) + "}[" + crossTerms + "]$$";
html += "$$= \\frac{1}{" + (N-1) + "}[" + expandedXY + "]$$";
html += "$$= \\frac{" + sumCross + "}{" + (N-1) + "}$$";
html += "$$= " + sxy.toFixed(6) + "$$";

// Matrix Form
html += "$$S = \\begin{bmatrix}"
        + sxx.toFixed(4) + " & " + sxy.toFixed(4) + "\\\\"
        + sxy.toFixed(4) + " & " + syy.toFixed(4)
        + "\\end{bmatrix}$$";


// -------- EIGENVALUES --------

html += "<h3>Step 3: Eigenvalues</h3>";

html += "$$|S-\\lambda I|=0$$";
html += "$$\\left|\\begin{matrix}"
        + a.toFixed(3) + "-\\lambda & " + b.toFixed(3)
        + "\\\\"
        + b.toFixed(3) + " & " + d.toFixed(3) + "-\\lambda"
        + "\\end{matrix}\\right|=0$$";

html += "$$((" + a.toFixed(3) + "-\\lambda)("
        + d.toFixed(3) + "-\\lambda)-("
        + b.toFixed(3) + ")^2)=0$$";

html += "$$\\lambda_1=" + lambda1.toFixed(6)
        + ",\\quad \\lambda_2=" + lambda2.toFixed(6) + "$$";


// -------- EIGENVECTORS --------

html += "<h3>Step 4: Eigenvectors</h3>";

html += "$$SU = \\lambda U$$";

html += "$$\\begin{bmatrix}"
        + a.toFixed(2) + " & " + b.toFixed(2)
        + "\\\\"
        + b.toFixed(2) + " & " + d.toFixed(2)
        + "\\end{bmatrix}"
        + "\\begin{bmatrix}U_1\\\\U_2\\end{bmatrix}"
        + "="
        + lambda1.toFixed(2)
        + "\\begin{bmatrix}U_1\\\\U_2\\end{bmatrix}$$";

// Rearranged form
let A11 = (a - lambda1).toFixed(2);
let A12 = b.toFixed(2);
let A21 = b.toFixed(2);
let A22 = (d - lambda1).toFixed(2);

html += "$$\\begin{bmatrix}"
        + A11 + " & " + A12
        + "\\\\"
        + A21 + " & " + A22
        + "\\end{bmatrix}"
        + "\\begin{bmatrix}U_1\\\\U_2\\end{bmatrix}=0$$";

// Take first row equation
html += "$$" + A11 + "U_1 + " + A12 + "U_2 = 0$$";

// Take vector directly from coefficients (swap + sign change logic)
html += "$$U = \\begin{bmatrix}"
        + A12 + "\\\\"
        + (-A11).toFixed(2)
        + "\\end{bmatrix}$$";

// Normalize
let rawU1 = parseFloat(A12);
let rawU2 = -parseFloat(A11);

let mag = Math.sqrt(rawU1*rawU1 + rawU2*rawU2);

html += "$$||U|| = \\sqrt{(" + rawU1.toFixed(2)
        + ")^2 + (" + rawU2.toFixed(2)
        + ")^2} = "
        + mag.toFixed(4) + "$$";

html += "$$e_1 = \\frac{1}{" + mag.toFixed(4)
        + "} \\begin{bmatrix}"
        + rawU1.toFixed(2) + "\\\\"
        + rawU2.toFixed(2)
        + "\\end{bmatrix}$$";

html += "$$= \\begin{bmatrix}"
        + e1[0].toFixed(4)
        + "\\\\"
        + e1[1].toFixed(4)
        + "\\end{bmatrix}$$";

// -------- PROJECTION TABLE --------

html += "<h3>Step 5: Projection Values</h3>";

html += "<table border='1' cellpadding='6'><tr><th>Point</th><th>P_i</th></tr>";

for(let i=0;i<N;i++){
html += "<tr><td>P"+(i+1)+"</td><td>"+projections[i].toFixed(6)+"</td></tr>";
}

html += "</table>";

document.getElementById("calc").innerHTML = html;

renderMathInElement(document.getElementById("calc"), {
    delimiters: [{left: "$$", right: "$$", display: true}]
});
}