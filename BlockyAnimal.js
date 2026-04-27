// ColoredPoint.js (c) 2012 matsuda
// Vertex shader program
var VSHADER_SOURCE =
  'attribute vec4 a_Position;\n' +
  'uniform mat4 u_ModelMatrix;\n' +
  'uniform mat4 u_GlobalRotateMatrix;\n' +
  'void main() {\n' +
  '  gl_Position = u_GlobalRotateMatrix * u_ModelMatrix * a_Position;\n' +
  '}\n';

// Fragment shader program
var FSHADER_SOURCE =
  'precision mediump float;\n' +
  'uniform vec4 u_FragColor;\n' +  // uniform変数
  'void main() {\n' +
  '  gl_FragColor = u_FragColor;\n' +
  '}\n';

let canvas;
let gl;
let a_Position;
let u_FragColor;
let u_ModelMatrix;
let u_GlobalRotateMatrix;

function setupWebGL() {
  // Retrieve <canvas> element
  canvas = document.getElementById('webgl');

  // Get the rendering context for WebGL
  //gl = getWebGLContext(canvas);
  gl = canvas.getContext("webgl", { preserveDrawingBuffer: true });
  //gl = canvas.getContext("webgl", { preserveDrawingBuffer: true })
  if (!gl) {
    console.log('Failed to get the rendering context for WebGL');
    return;
  }

  // enabel depth
  gl.enable(gl.DEPTH_TEST);
}

function connectVariablesToGLSL() {
  // Initialize shaders
  if (!initShaders(gl, VSHADER_SOURCE, FSHADER_SOURCE)) {
    console.log('Failed to intialize shaders.');
    return;
  }

  // // Get the storage location of a_Position
  a_Position = gl.getAttribLocation(gl.program, 'a_Position');
  if (a_Position < 0) {
    console.log('Failed to get the storage location of a_Position');
    return;
  }

  // Get the storage location of u_FragColor
  u_FragColor = gl.getUniformLocation(gl.program, 'u_FragColor');
  if (!u_FragColor) {
    console.log('Failed to get the storage location of u_FragColor');
    return;
  }

  // Get the storage location of u_ModelMatrix
  u_ModelMatrix = gl.getUniformLocation(gl.program, 'u_ModelMatrix');
  if (!u_ModelMatrix) {
    console.log('Failed to get the storage location of u_ModelMatrix');
    return;
  }

  // Get the storage location of u_ModelMatrix
  u_GlobalRotateMatrix = gl.getUniformLocation(gl.program, 'u_GlobalRotateMatrix');
  if (!u_GlobalRotateMatrix) {
    console.log('Failed to get the storage location of u_GlobalRotateMatrix');
    return;
  }

  // set and intial value for this matrix to identity
  var identityM = new Matrix4();
  gl.uniformMatrix4fv(u_ModelMatrix, false, identityM.elements);
}

//constants
const POINT = 0;
const TRIANGLE = 1;
const CIRCLE = 2;

// global selection vars
let g_selectedColor = [1.0, 1.0, 1.0, 1.0]
let g_globalAngleX = 0;
let g_globalAngleY = 0;
let g_tailAnimation = false;
let g_headAnimation = false;
let g_legsAnimation = false;
let g_bodyAnimation = false;
let g_flLegAngle = 0;
let g_frLegAngle = 0;
let g_blLegAngle = 0;
let g_brLegAngle = 0;
let g_tailBaseAngle = 10;
let g_tailMidAngle = -10;
let g_tailTuffAngle = 0;
let g_bodyAngle = 0;
let g_headAngle = 10;
let g_hornAngle = 20;

// connect buttons, sliders, etc.. to do stuff
function addActionsForHtmlUI() {

  // - connect buttons -
  // tail animation
  document.getElementById("animationTailOnButton").onclick = function () { g_tailAnimation = true; };
  document.getElementById("animationTailOffButton").onclick = function () { g_tailAnimation = false; };
  // head animation
  document.getElementById("animationHeadOnButton").onclick = function () { g_headAnimation = true; };
  document.getElementById("animationHeadOffButton").onclick = function () { g_headAnimation = false; };
  // torso animation
  document.getElementById("animationBodyOnButton").onclick = function () { g_bodyAnimation = true; };
  document.getElementById("animationBodyOffButton").onclick = function () { g_bodyAnimation = false; };
  // legs animation
  document.getElementById("animationLegsOnButton").onclick = function () { g_legsAnimation = true; };
  document.getElementById("animationLegsOffButton").onclick = function () { g_legsAnimation = false; };


  // - connect sliders -

  //connect leg sliders
  document.getElementById('flSlide').addEventListener("input", function () {
    g_flLegAngle = this.value;
    renderScene();
  })
  document.getElementById('frSlide').addEventListener("input", function () {
    g_frLegAngle = this.value;
    renderScene();
  })
  document.getElementById('blSlide').addEventListener("input", function () {
    g_blLegAngle = this.value;
    renderScene();
  })
  document.getElementById('brSlide').addEventListener("input", function () {
    g_brLegAngle = this.value;
    renderScene();
  })

  //connect tail sliders
  document.getElementById('tailBaseSlide').addEventListener("input", function () {
    g_tailBaseAngle = this.value;
    renderScene();
  })
  document.getElementById('tailMidSlide').addEventListener("input", function () {
    g_tailMidAngle = this.value;
    renderScene();
  })
  document.getElementById('tailTuffSlide').addEventListener("input", function () {
    g_tailTuffAngle = this.value;
    renderScene();
  })

  //connect body slider
  document.getElementById('bodySlide').addEventListener("input", function () {
    g_bodyAngle = this.value;
    renderScene();
  })


  //connect head sliders
  document.getElementById('headSlide').addEventListener("input", function () {
    g_headAngle = this.value;
    renderScene();
  })
  document.getElementById('hornSlide').addEventListener("input", function () {
    g_hornAngle = this.value;
    renderScene();
  })



  //connect angle sliders
  document.getElementById('angleSlideX').addEventListener("input", function () {
    g_globalAngleX = this.value;
    document.getElementById("angleXText").textContent = this.value.toString();
    renderScene();
  })
  document.getElementById('angleSlideY').addEventListener("input", function () {
    g_globalAngleY = this.value;
    document.getElementById("angleYText").textContent = this.value.toString();
    renderScene();
  })
}

// move camera with mouse
function click(ev) {

  // extract the click coordinates from event
  let [x, y] = convertCoordinatesEventToGL(ev);

  console.log()

  // convert coordinates to camera position
  g_globalAngleX = 180 * [x, y][0]
  g_globalAngleY = 180 * [x, y][1]
}

// main function
function main() {

  // call setup funcitons
  setupWebGL(); // setup canvas and gl variables
  connectVariablesToGLSL(); //setup GLSL shader program and aconnect GLSL varaibles
  addActionsForHtmlUI(); // setup html buttons

  // setup mouse camera interaction
  canvas.onmousedown = click;
  canvas.onmousemove = function (ev) { if (ev.buttons == 1) { click(ev) } };


  // Specify the color for clearing <canvas>
  gl.clearColor(0.0, 0.0, 0.0, 1.0);

  // Clear <canvas>
  //gl.clear(gl.COLOR_BUFFER_BIT);

  // render
  renderScene();
  requestAnimationFrame(tick);
}


var g_startTime = performance.now() / 1000;
var g_seconds = performance.now() / 1000 - g_startTime;

function tick() {
  //print debug info so we knwo we are running
  g_seconds = performance.now() / 1000 - g_startTime;
  //console.log(g_seconds);

  // update animation angles
  updateAnimationAngles();

  // draw everything
  renderScene();

  // tell the browser to update again when it has time
  requestAnimationFrame(tick);
}



function convertCoordinatesEventToGL(ev) {
  var x = ev.clientX; // x coordinate of a mouse pointer
  var y = ev.clientY; // y coordinate of a mouse pointer
  var rect = ev.target.getBoundingClientRect();

  x = ((x - rect.left) - canvas.width / 2) / (canvas.width / 2);
  y = (canvas.height / 2 - (y - rect.top)) / (canvas.height / 2);

  return [x, y];
}

function updateAnimationAngles() {

  if (g_legsAnimation) {
    g_flLegAngle = 20 * Math.sin(g_seconds * 6)
    g_frLegAngle = 20 * Math.sin(g_seconds * 6)

    g_blLegAngle = 20 * Math.cos(g_seconds * 6 - 0.5)
    g_brLegAngle = 20 * Math.cos(g_seconds * 6 - 0.5)
  }

  if (g_tailAnimation) {
    g_tailBaseAngle = 20 * Math.abs(Math.cos(g_seconds * 4))
    g_tailMidAngle = 20 * (Math.sin(g_seconds * 8))
    g_tailtuff = 10 * (Math.sin(g_seconds * 4))
  }

  if (g_bodyAnimation) {
    g_bodyAngle = 10 * Math.cos(g_seconds * 6)
  }

  if (g_headAnimation) {
    g_headAngle = 10 - 10 * Math.abs(Math.sin(g_seconds * 3))
  }

}

// handles the drawing of everything on the screen whenever it is updated
function renderScene() {
  // start preformance
  var startTime = performance.now();

  // set the cameras rotation matix
  var globalRotMat = new Matrix4().rotate(-g_globalAngleX, 0, 1, 0);
  globalRotMat.rotate(g_globalAngleY, 1, 0, 0);
  gl.uniformMatrix4fv(u_GlobalRotateMatrix, false, globalRotMat.elements);

  // Clear <canvas>
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.clear(gl.COLOR_BUFFER_BIT);


  // draws animal shape
  renderAnimal()


  /*
  // preformance stress test
  var k = 100;
  for (var i = 1; i < k; i++) {
    var c = new Cube();
    c.matrix.translate(-.8, 1.9 * i / k - 1.0, 0)
    c.matrix.rotate(g_seconds * 100, 1, 1, 1);
    c.matrix.scale(.1, 0.5 / k, 1.0 / k);
    c.render();
  }
  */


  //display preformance
  var duration = performance.now() - startTime;
  sendTextToHTML(" ms: " + Math.floor(duration) + " fps: " + Math.floor(1000 / duration), "preformance")
}


function renderAnimal() {

  // body
  var body = new Cylinder();
  body.color = [0.2, 0.2, 0.27, 1.0];
  body.matrix.setTranslate(0, 0, 0);
  body.matrix.rotate(90, 0, 0, 1)
  body.matrix.rotate(g_bodyAngle, 0, 0, 1) // body lean forward or back
  var bodyCordMat = new Matrix4(body.matrix);
  body.matrix.scale(0.75, 1, 0.4);
  body.render();


  // -- head --
  // head
  var head = new Cube();
  head.color = [0.2, 0.2, 0.27, 1.0];
  head.matrix = new Matrix4(bodyCordMat);
  head.matrix.translate(0.5, 0.3, -0.15)
  head.matrix.rotate(90, 0, 0, 1); // head rotation
  head.matrix.rotate(g_headAngle, 0, 0, 1)
  var headCordMat = new Matrix4(head.matrix);
  head.matrix.scale(0.6, 0.3, 0.3);
  head.render();

  // horn right
  var hornR = new Cone();
  hornR.color = [0.9, 0.9, 0.9, 1.0];
  hornR.matrix = new Matrix4(headCordMat);
  hornR.matrix.rotate(180, 0, 0, 1);
  hornR.matrix.translate(-0.2, 0.1, 0.05)
  hornR.matrix.rotate(-15, 1, 0, 0);
  hornR.matrix.rotate(g_hornAngle, 0, 0, 1); // horn lean forward
  hornR.matrix.scale(0.1, 0.3, 0.1);
  hornR.render();

  // horn right
  var hornL = new Cone();
  hornL.color = [0.9, 0.9, 0.9, 1.0];
  hornL.matrix = new Matrix4(headCordMat);
  hornL.matrix.rotate(180, 0, 0, 1);
  hornL.matrix.translate(-0.2, 0.1, 0.25)
  hornL.matrix.rotate(15, 1, 0, 0);
  hornL.matrix.rotate(g_hornAngle, 0, 0, 1); // horn lean forward
  hornL.matrix.scale(0.1, 0.3, 0.1);
  hornL.render();


  // -- tail --
  // base
  var tailbase = new Cylinder();
  tailbase.color = [0.2, 0.2, 0.27, 1.0];
  tailbase.matrix = new Matrix4(bodyCordMat);
  tailbase.matrix.translate(.35, -.5, 0)
  tailbase.matrix.rotate(90, 0, 0, 1);
  tailbase.matrix.rotate(g_tailBaseAngle, 0, 0, 1); // alter tail rotation
  tailbase.matrix.translate(0, 0.25, 0)
  var tailBaseCordMat = new Matrix4(tailbase.matrix);
  tailbase.matrix.scale(0.1, 0.5, 0.1);
  tailbase.render();

  // middle section
  var tailMid = new Cylinder();
  tailMid.color = [0.2, 0.2, 0.27, 1.0];
  tailMid.matrix = new Matrix4(tailBaseCordMat);
  tailMid.matrix.translate(0, 0.25, 0)
  tailMid.matrix.rotate(g_tailMidAngle, 0, 0, 1); // alter tail rotation
  tailMid.matrix.translate(0, 0.1, 0)
  var tailMidCordMat = new Matrix4(tailMid.matrix);
  tailMid.matrix.scale(0.1, 0.3, 0.1);
  tailMid.render();

  // tuff at end of tail
  var tailTuff = new Cube();
  tailTuff.color = [0.18, 0.18, 0.2, 1.0];
  tailTuff.matrix = new Matrix4(tailMidCordMat);
  tailTuff.matrix.translate(-0.075, 0.1, -0.075)
  tailTuff.matrix.rotate(g_tailTuffAngle, 0, 0, 1); // tuff rotation (limit 20)
  tailTuff.matrix.scale(0.15, 0.2, 0.15);
  tailTuff.render();


  // -- legs ---
  // front left leg
  var flLeg = new Cylinder();
  flLeg.color = [0.2, 0.2, 0.27, 1.0];
  flLeg.matrix = new Matrix4(bodyCordMat);
  flLeg.matrix.translate(-0.25, 0.25, 0.15)
  flLeg.matrix.rotate(90, 0, 0, 1);
  flLeg.matrix.rotate(g_flLegAngle, 0, 0, 1); // alter leg rotation
  flLeg.matrix.translate(0, 0.25, 0)
  var tailflLegCordMat = new Matrix4(flLeg.matrix);
  flLeg.matrix.scale(0.15, 0.75, 0.15);
  flLeg.render();

  // front left foot
  var footFL = new Cube();
  footFL.color = [0.18, 0.18, 0.2, 1.0];
  footFL.matrix = new Matrix4(tailflLegCordMat);
  footFL.matrix.translate(-0.075, 0.25, -0.075)
  footFL.matrix.rotate(90, 0, 0, 1);
  footFL.matrix.translate(0, -0.25, 0)
  footFL.matrix.scale(0.15, 0.25, 0.15);
  footFL.render();


  // front right leg
  var frLeg = new Cylinder();
  frLeg.color = [0.2, 0.2, 0.27, 1.0];
  frLeg.matrix = new Matrix4(bodyCordMat);
  frLeg.matrix.translate(-0.25, 0.25, -0.15)
  frLeg.matrix.rotate(90, 0, 0, 1);
  frLeg.matrix.rotate(g_frLegAngle, 0, 0, 1); // alter leg rotation
  frLeg.matrix.translate(0, 0.25, 0)
  var tailfrLegCordMat = new Matrix4(frLeg.matrix);
  frLeg.matrix.scale(0.15, 0.75, 0.15);
  frLeg.render();

  // front right foot
  var footFR = new Cube();
  footFR.color = [0.18, 0.18, 0.2, 1.0];
  footFR.matrix = new Matrix4(tailfrLegCordMat);
  footFR.matrix.translate(-0.075, 0.25, -0.075)
  footFR.matrix.rotate(90, 0, 0, 1);
  footFR.matrix.translate(0, -0.25, 0)
  footFR.matrix.scale(0.15, 0.25, 0.15);
  footFR.render();


  // back left leg
  var blLeg = new Cylinder();
  blLeg.color = [0.2, 0.2, 0.27, 1.0];
  blLeg.matrix = new Matrix4(bodyCordMat);
  blLeg.matrix.translate(-0.25, -0.25, 0.15)
  blLeg.matrix.rotate(90, 0, 0, 1);
  blLeg.matrix.rotate(g_blLegAngle, 0, 0, 1); // alter leg rotation
  blLeg.matrix.translate(0, 0.25, 0)
  var tailblLegCordMat = new Matrix4(blLeg.matrix);
  blLeg.matrix.scale(0.15, 0.75, 0.15);
  blLeg.render();

  // back left foot
  var footBL = new Cube();
  footFL.color = [0.18, 0.18, 0.2, 1.0];
  footFL.matrix = new Matrix4(tailblLegCordMat);
  footFL.matrix.translate(-0.075, 0.25, -0.075)
  footFL.matrix.rotate(90, 0, 0, 1);
  footFL.matrix.translate(0, -0.25, 0)
  footFL.matrix.scale(0.15, 0.25, 0.15);
  footFL.render();


  // back right leg
  var brLeg = new Cylinder();
  brLeg.color = [0.2, 0.2, 0.27, 1.0];
  brLeg.matrix = new Matrix4(bodyCordMat);
  brLeg.matrix.translate(-0.25, -0.25, -0.15)
  brLeg.matrix.rotate(90, 0, 0, 1);
  brLeg.matrix.rotate(g_brLegAngle, 0, 0, 1); // alter leg rotation
  brLeg.matrix.translate(0, 0.25, 0)
  var tailbrLegCordMat = new Matrix4(brLeg.matrix);
  brLeg.matrix.scale(0.15, 0.75, 0.15);
  brLeg.render();

  // back right foot
  var footBR = new Cube();
  footBR.color = [0.18, 0.18, 0.2, 1.0];
  footBR.matrix = new Matrix4(tailbrLegCordMat);
  footBR.matrix.translate(-0.075, 0.25, -0.075)
  footBR.matrix.rotate(90, 0, 0, 1);
  footBR.matrix.translate(0, -0.25, 0)
  footBR.matrix.scale(0.15, 0.25, 0.15);
  footBR.render();

}


/*
function renderScene() {

  // start preformance
  var startTime = performance.now();

  // pass matrix to u_ModelMatrix attribute
  var globalRotMat = new Matrix4().rotate(g_globalAngle, 0, 1, 0);
  gl.uniformMatrix4fv(u_GlobalRotateMatrix, false, globalRotMat.elements);

  // Clear <canvas>
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.clear(gl.COLOR_BUFFER_BIT);

  // draw body cube
  var body = new Cube();
  body.color = [1.0, 0.0, 0.0, 1.0];
  body.matrix.translate(-.25, -.75, 0.0);
  body.matrix.rotate(-5, 1, 0, 0)
  body.matrix.scale(0.5, .3, .5);
  body.render();

  // draw a left arm
  var leftArm = new Cube();
  leftArm.color = [1, 1, 0, 1];
  leftArm.matrix.setTranslate(0, -.5, 0.0);
  leftArm.matrix.rotate(-5, 1, 0, 0);
  leftArm.matrix.rotate(-g_yelloAngle, 0, 0, 1);
  var yellowCoordinatesMat = new Matrix4(leftArm.matrix);
  leftArm.matrix.scale(0.25, .7, .5);
  leftArm.matrix.translate(-.5, 0, 0);
  leftArm.render();

  // magenta box
  var box = new Cube();
  box.color = [1, 0, 1, 1];
  box.matrix = yellowCoordinatesMat;
  box.matrix.translate(0, 0.65, 0);
  box.matrix.rotate(-g_magentaAngle, 0, 0, 1);
  box.matrix.scale(.3, .3, .3);
  box.matrix.translate(-0.5, 0, -0.001);
  box.render();

  
  // preformance stress test
  var k = 100;
  for (var i = 1; i < k; i++) {
    var c = new Cube();
    c.matrix.translate(-.8, 1.9 * i / k - 1.0, 0)
    c.matrix.rotate(g_seconds * 100, 1, 1, 1);
    c.matrix.scale(.1, 0.5 / k, 1.0 / k);
    c.render();
  }

  //display preformance
  var duration = performance.now() - startTime;
  sendTextToHTML(" ms: " + Math.floor(duration) + " fps: " + Math.floor(1000 / duration), "preformance")
}
*/




// display text in html
function sendTextToHTML(text, htmlID) {
  var htmlElm = document.getElementById(htmlID);
  if (!htmlElm) {
    console.log("Failed to get " + htmlID + " from HTML");
    return;
  }
  htmlElm.innerHTML = text;
}
