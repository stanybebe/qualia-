var ccA = 0;
var ccB = 0;
var ccC = 0;
var ccD = 0;
var ccE = 0;
var ccF = 0;
var ccG = 0;
var ccH = 0;
var ccI = 0;
var obj;
var mobi;
var wobi;
var objswitch = 0;
var tex3;
var red;
var green;
var blue;
let lightPulse = 0.0;
let lightTarget = 0.0;
var size = .05;
var count = 8;
let ringRadius = 0.8;
let ringTarget = 0.8;
let speed = 1.5;
let amp = 1.0;
let yJitterAmt = 0.0;
let yJitterTarget = 0.0;
let yJitterSeed = 0.0;
const GRID = 128;
let brightMap = new Float32Array(GRID * GRID);
let cellW, cellH;
let samplers = [];
let lightx = 0.0;
let lighty = 0.0;
let lightz = -3.0;
let midiLog = [];
let modifier = 0;
const MAX_LOG_LINES = 14;
let consoleFont;
let blurShader;
let blurBuffer;
let molds = []; let num = 4000;
let d;
let moldBuffer;
let bulgeAmt;
function setup() {
  pixelDensity(1);
  angleMode(DEGREES);
  createCanvas(1920 / 3, 1200 / 3, WEBGL);
  tex3 = createGraphics(1920 / 3, 1200 / 3, WEBGL);
  blurBuffer = createGraphics(1920 / 3, 1200 / 3, WEBGL);
  moldBuffer = createGraphics(width, height);
  moldBuffer.clear();
  cellW = tex3.width / GRID;
  cellH = tex3.height / GRID;

  textSize(width / 10);
  textAlign(LEFT, CENTER);
  // Enable WebMidi.js and trigger the onWebMidiEnabled() function when ready.
  WebMidi.enable()
    .then(onWebMidiEnabled)
    .catch(err => alert(err));


  let spawnRadius = 100;

  for (let i = 0; i < num; i++) {
    let angle = i * 360 / num;
    let x = moldBuffer.width / 2 + spawnRadius * cos(angle);
    let y = moldBuffer.height / 2 + spawnRadius * sin(angle);
    molds.push(new Mold(x, y));
  }
}

function preload() {
  myShader = loadShader("vertShader.vert", "texture.frag");
  blurShader = loadShader("blurVert.vert", "blur.frag");
  consoleFont = loadFont("VT323-Regular.ttf");
}

function logMidi(msg) {
  midiLog.push(msg);
  if (midiLog.length > MAX_LOG_LINES) midiLog.shift();
}
function draw() {

  // Bypass MIDI - set default values for testing


  // var mapccR = map(ccE, 0, 127, 0, 1);
  // var mapccG = map(ccF, 0, 127, 0, 1);
  // var mapccB = map(ccG, 0, 127, 0, 1);
  // smooth toward targets
  lightPulse = lerp(lightPulse, lightTarget, 0.5);
  ringRadius = lerp(ringRadius, ringTarget, 0.35);
  yJitterAmt = lerp(yJitterAmt, yJitterTarget, 0.4);

  // // decay targets (slow ramp out)
  lightTarget *= 0.54;
  bulgeAmt = lerp(bulgeAmt, .4, 0.12);
  bulgeMap = map(bulgeAmt, 0, 1, 0.015, .8, true);
  ringTarget = lerp(ringTarget, 0.6, 0.08);
   // faster return to base
  yJitterTarget = lerp(yJitterTarget, 0.0, 0.15);

  // send to shader

  myShader.setUniform("u_modifier", modifier);
  // myShader.setUniform("u_brightness", mapccBrightness);
  myShader.setUniform("u_brightness", 3.);
  myShader.setUniform("u_lightPulse", lightPulse);
  myShader.setUniform("u_ringRadius", ringRadius);
  myShader.setUniform("u_yJitterAmt", yJitterAmt);
  myShader.setUniform("u_yJitterSeed", yJitterSeed);
  background(0);
  myShader.setUniform("u_time", frameCount * 0.1);
  myShader.setUniform("u_resolution", [tex3.width, tex3.height]);
  myShader.setUniform("speed", speed);
  myShader.setUniform("amp", amp);
  myShader.setUniform("offset", 1.0);
  myShader.setUniform("red", red);
  myShader.setUniform("green", green);
  myShader.setUniform("blue", blue);
  myShader.setUniform("u_ringCount", count);
  myShader.setUniform("u_ringSize", size);
  myShader.setUniform("lightx", lightx);
  myShader.setUniform("lighty", lighty);
  myShader.setUniform("lightz", lightz);
  tex3.push();
  tex3.noStroke();
  tex3.shader(myShader);
  tex3.rect(-width / 2, -height / 2, width, height);

  tex3.pop();
  // buildBrightnessMap(tex3);

  var blurAmt = map(ccF, 0, 1, 0, 5, true); // clamp = true, keep taps small
  blurBuffer.shader(blurShader);
  blurShader.setUniform("u_bulgeAmt", bulgeMap);
  blurShader.setUniform("u_time", frameCount * 0.1);
  blurShader.setUniform("tex", tex3);
  blurShader.setUniform("texelSize", [1 / tex3.width, 1 / tex3.height]);
  blurShader.setUniform("blurAmt", blurAmt);
  blurBuffer.noStroke();
  blurBuffer.rect(-width / 2, -height / 2, width, height);

image(blurBuffer, -width / 2, -height / 2, width, height);

  push();
  var blurOpacity = map(ccF, 0, 1, 0, 255, true);
  tint(255, blurOpacity);
  image(blurBuffer, -width / 2, -height / 2, width, height);
  pop();
  // Fade the existing transparent trails.
  let ctx = moldBuffer.drawingContext;
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "rgba(0, 0, 0, 0.02)";
  ctx.fillRect(0, 0, moldBuffer.width, moldBuffer.height);
  ctx.restore();

  moldBuffer.loadPixels();
  moldBuffer.noStroke();
  moldBuffer.fill(255);

  if (key === "s") noLoop();

  for (let i = 0; i < molds.length; i++) {
    molds[i].stop = key === "s";
    molds[i].update();
    molds[i].display(10*lightPulse);
    
  }

  image(moldBuffer, -width / 2, -height / 2, width, height);


  // for (const s of samplers) {
  //   s.display();
  // }
  ////////////////CONSOLE ON SCREEN////////////////////
  push();
  noStroke();
  fill(255);
  textFont(consoleFont);
  textSize(12);
  textAlign(LEFT, TOP);
  const lineH = 12;
  const startY = -height / 2 + 6;
  for (let i = 0; i < midiLog.length; i++) {
    text(midiLog[i], -width / 2 + 6, startY + i * lineH);
  }
  pop();


}

function onWebMidiEnabled() {

  // Check if at least one MIDI input is detected. If not, display warning and quit.
  if (WebMidi.inputs.length < 1) {
    alert("No MIDI inputs detected.");
    return;
  }

  // Add a listener on all the MIDI inputs that are detected
  WebMidi.inputs.forEach(input => {

    // When a "note on" is received on MIDI channel 1, generate a random color start
    input.channels[1].addListener("controlchange", cc => {
      logMidi(`CC${cc.controller.number}=${cc.value}`);

      if (cc.controller.number == 0) {
        ccA = cc.value;
      }
      if (cc.controller.number == 1) {
        ccB = cc.value;
      }
      if (cc.controller.number == 2) {
        ccC = cc.value;
      }
      if (cc.controller.number == 3) {
        ccD = cc.value;
      }
      if (cc.controller.number == 4) {
        ccE = cc.value;
      }
      if (cc.controller.number == 5) {
        ccF = cc.value;
      }
      if (cc.controller.number == 6) {
        ccG = cc.value;
      }
      if (cc.controller.number == 7) {
        ccH = cc.value;
      }
      if (cc.controller.number == 8) {
        ccI = cc.value;
      }







    });
    input.channels[4].addListener("noteon", n => {
      logMidi(`NOTEON ch4 note=${n.note.number}`);
      logMidi(`NOTEON ch4 vel=${n.note.attack}`);

      const note = n.note.number;
      gfxStates(note, n.note.attack);



      if (n.note.number === 59) {
        // moldBuffer.clear(); // remove this line to keep old trails

      molds = [];

        const spawnRadius = 100 * n.note.attack;
        for (let i = 0; i < num; i++) {
       

          const angle = i * 360 / num;
          const x = moldBuffer.width / 2 + spawnRadius * cos(angle);
          const y = moldBuffer.height / 2 + spawnRadius * sin(angle);
          molds.push(new Mold(x, y));
        }
      }

    });


  });

}

function mousePressed() {
  if (mouseX > 0 && mouseX < 100 && mouseY > 0 && mouseY < 100) {
    let fs = fullscreen();
    fullscreen(!fs);
  }
}

function gfxStates(note, attack) {
  switch (note) {
    //dark black
    case 60:
      bulgeAmt = attack
      lightTarget = attack;
      ringTarget = map(1, 0, 1, 0.05, .3, true);  // high vel = tight, low = spread
      yJitterTarget = map(1, 0, 1, 0.0001, 0.1, true);
      yJitterSeed = random(1000.0); // new random layout each hit
      red = .029;
      green = .124;
      blue = .082;
      count = 3;
      size = .91;
      speed = 3.20;
      lightx = 0.0;
      lighty = 10.0;
      lightz = .0;
      modifier = 0.0;

      break;
    //       //purple
    //     case 61:
    //       lightTarget = max(lightTarget, 0.2);
    //       ringTarget = map(1, 0, 1, 0.15, .9, true);  // high vel = tight, low = spread
    //       yJitterTarget = map(1, 0, 1, 0.01, 0.02, true);
    //       yJitterSeed = random(10000.0); // new random layout each hit
    //       red = .4;
    //       green = .0;
    //       blue = .9;
    //       count = 4;
    //       size = 2.9;
    //       speed = .5;

    //       lightx = 0.0;
    //       lighty = -10.0;
    //       lightz = -10.0;
    //       modifier = 0.0;
    //       break;

    //       //blue
    //     case 62:
    //       lightTarget = max(lightTarget, 0.4 + 1.2);
    //       ringTarget = map(1, 0, 1, 0.15, 1.4, true);  // high vel = tight, low = spread
    //       yJitterTarget = map(1, 0, 1, 0.00001, 0.002, true);
    //       yJitterSeed = random(10000.0);
    //       red = .0;
    //       green = .3;
    //       blue = .9;
    //       count = 7;
    //       size = .7;
    //       speed = .8;
    //       lightx = 0.0;
    //       lighty = 10.0;
    //       lightz = 10.0;
    //       modifier = 0.0;
    //       break;

    //     case 63:
    //       lightTarget = max(lightTarget, 3.4);
    //       ringTarget = map(1, 0, 1, 0.15, .94, true);  // high vel = tight, low = spread
    //       yJitterTarget = map(1, 0, 1, 0.01, 0.007, true);
    //       yJitterSeed = random(10000.0);
    //       red = .7;
    //       green = .3;
    //       blue = .0;
    //       count = 12;
    //       size = .2;
    //       speed = 2.8;
    //       lightx = 0.0;
    //       lighty = 10.0;
    //       lightz = -10.0;
    //       modifier = 0.0;
    //       break;
    // //pink
    //     case 64:
    //       lightTarget = max(lightTarget, 0.4 + 1.8);
    //       ringTarget = map(1, 0, 1, 0.15, 1.4, true);  // high vel = tight, low = spread
    //       yJitterTarget = map(1, 0, 1, 0.000001, 0.0002, true);
    //       yJitterSeed = random(10000.0);
    //       red = .9;
    //       green = .0;
    //       blue = .5;
    //       count = 5;
    //       size = 4.2;
    //       speed = .008;
    //       lightx = 0.0;
    //       lighty = 10.0;
    //       lightz = .0;
    //       modifier = 0.0;
    //       break;
    // //gray
    //     case 65:
    //       lightTarget = max(lightTarget, 0.4 + 1.8);
    //       ringTarget = map(1, 0, 1, 0.05, .4, true);  // high vel = tight, low = spread
    //       yJitterTarget = map(1, 0, 1, 0.00001, 3.2, true);
    //       yJitterSeed = random(10000.0);
    //       red = .0;
    //       green = .9;
    //       blue = .2;
    //       count = 13;
    //       size = .002;
    //       speed = .8;
    //       lightx = 0.0;
    //       lighty = -10.0;
    //       lightz = -10.0;
    //       modifier = 2.0;
    //       break;

    //       case 66:
    //       lightTarget = max(lightTarget, 0.4 + 1.8);
    //       ringTarget = map(1, 0, 1, 0.05, .4, true);  // high vel = tight, low = spread
    //       yJitterTarget = map(1, 0, 1, 0.1, .2, true);
    //       yJitterSeed = random(100.0);
    //       red = .3;
    //       green = .3;
    //       blue = .3;
    //       count = 7;
    //       size = 2.2;
    //       speed = 3.8;
    //       lightx = 0.0;
    //       lighty = -10.0;
    //       lightz = 10.0;
    //       modifier = 1.0;
    //       break;
  }
}

class Mold {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    // this.x = random(width/2 - 20, width/2 + 20);
    // this.y = random(height/2 - 20, height/2 + 20); 
    this.r = 0.5;

    this.heading = random(360);
    this.vx = cos(this.heading);
    this.vy = sin(this.heading);
    this.rotAngle = 45;
    this.stop = false // Boolean variable to stop molds from moving 

    // Sensor variables
    this.rSensorPos = createVector(0, 0);
    this.lSensorPos = createVector(0, 0);
    this.fSensorPos = createVector(0, 0);
    this.sensorAngle = 45;
    this.sensorDist = 10;

  }

  update() {
    // Using this.stop to control when molds stop moving
    if (this.stop) {
      this.vx = 0;
      this.vy = 0;
    } else {
      this.vx = cos(this.heading);
      this.vy = sin(this.heading);
    }

    // Using % Modulo expression to wrap around the canvas
    this.x = (this.x + this.vx + width) % width;
    this.y = (this.y + this.vy + height) % height;

    // Get 3 sensor positions based on current position and heading
    this.getSensorPos(this.rSensorPos, this.heading + this.sensorAngle);
    this.getSensorPos(this.lSensorPos, this.heading - this.sensorAngle);
    this.getSensorPos(this.fSensorPos, this.heading);

    let w = moldBuffer.width;
    let pixels = moldBuffer.pixels;

    let r = pixels[4 * (floor(this.rSensorPos.y) * w + floor(this.rSensorPos.x)) + 3];
    let l = pixels[4 * (floor(this.lSensorPos.y) * w + floor(this.lSensorPos.x)) + 3];
    let f = pixels[4 * (floor(this.fSensorPos.y) * w + floor(this.fSensorPos.x)) + 3];
    let speed = 1;
    // Compare values of f, l, and r to determine movement 
    if (f > l && f > r) {
      this.heading += 0;
    } else if (f < l && f < r) {
      if (random(1) < 0.5) {
        this.heading += this.rotAngle * speed;
      } else {
        this.heading -= this.rotAngle * speed;
      }
    } else if (l > r) {
      this.heading += -this.rotAngle * speed;
    } else if (r > l) {
      this.heading += this.rotAngle * speed;
    }


  }

  display(amp) {
    noStroke();
    let c = color(blue * 200 * amp, red * 200 * amp, green * 200 * amp);

    // Change the alpha value.
    c.setAlpha(8 * amp);
    moldBuffer.fill(c);
    moldBuffer.ellipse(this.x, this.y, this.r * 2, this.r * 2);

  }

  clear() {
    moldBuffer.clear();
  }

  getSensorPos(sensor, angle) {
    sensor.x = (this.x + this.sensorDist * cos(angle) + width) % width;
    sensor.y = (this.y + this.sensorDist * sin(angle) + height) % height;
  }

}