#ifdef GL_ES
precision mediump float;
#endif
uniform float u_brightness;
uniform vec2 u_resolution;
uniform float u_time;
uniform float speed;
uniform float uspace;
uniform float offset;
uniform float amp;
uniform float red;
uniform float green;
uniform float blue;
uniform float count;
uniform float size;
uniform float u_ringCount;
uniform float u_ringSize;
uniform float u_bulgeAmt;
uniform float u_lightPulse;
uniform float u_ringRadius;
uniform float u_yJitterAmt;
uniform float u_yJitterSeed;
uniform float lightx;
uniform float lighty;
uniform float lightz;
uniform float u_height;
#define MAX_STEPS 70
#define MAX_DIST 100.
#define SURF_DIST .15
uniform float u_modifier;
uniform float u_camY;
vec3 mod289(vec3 x)
{
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 mod289(vec4 x)
{
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 permute(vec4 x)
{
  return mod289(((x*34.0)+1.0)*x);
}

vec4 taylorInvSqrt(vec4 r)
{
  return 1.79284291400159 - 0.85373472095314 * r;
}

vec3 fade(vec3 t) {
  return t*t*t*(t*(t*6.0-15.0)+10.0);
}

// Classic Perlin noise
float cnoise(vec3 P)
{
  vec3 Pi0 = floor(P); // Integer part for indexing
  vec3 Pi1 = Pi0 + vec3(1.0); // Integer part + 1
  Pi0 = mod289(Pi0);
  Pi1 = mod289(Pi1);
  vec3 Pf0 = fract(P); // Fractional part for interpolation
  vec3 Pf1 = Pf0 - vec3(1.0); // Fractional part - 1.0
  vec4 ix = vec4(Pi0.x, Pi1.x, Pi0.x, Pi1.x);
  vec4 iy = vec4(Pi0.yy, Pi1.yy);
  vec4 iz0 = Pi0.zzzz;
  vec4 iz1 = Pi1.zzzz;

  vec4 ixy = permute(permute(ix) + iy);
  vec4 ixy0 = permute(ixy + iz0);
  vec4 ixy1 = permute(ixy + iz1);

  vec4 gx0 = ixy0 * (1.0 / 7.0);
  vec4 gy0 = fract(floor(gx0) * (1.0 / 7.0)) - 0.5;
  gx0 = fract(gx0);
  vec4 gz0 = vec4(0.5) - abs(gx0) - abs(gy0);
  vec4 sz0 = step(gz0, vec4(0.0));
  gx0 -= sz0 * (step(0.0, gx0) - 0.5);
  gy0 -= sz0 * (step(0.0, gy0) - 0.5);

  vec4 gx1 = ixy1 * (1.0 / 7.0);
  vec4 gy1 = fract(floor(gx1) * (1.0 / 7.0)) - 0.5;
  gx1 = fract(gx1);
  vec4 gz1 = vec4(0.5) - abs(gx1) - abs(gy1);
  vec4 sz1 = step(gz1, vec4(0.0));
  gx1 -= sz1 * (step(0.0, gx1) - 0.5);
  gy1 -= sz1 * (step(0.0, gy1) - 0.5);

  vec3 g000 = vec3(gx0.x,gy0.x,gz0.x);
  vec3 g100 = vec3(gx0.y,gy0.y,gz0.y);
  vec3 g010 = vec3(gx0.z,gy0.z,gz0.z);
  vec3 g110 = vec3(gx0.w,gy0.w,gz0.w);
  vec3 g001 = vec3(gx1.x,gy1.x,gz1.x);
  vec3 g101 = vec3(gx1.y,gy1.y,gz1.y);
  vec3 g011 = vec3(gx1.z,gy1.z,gz1.z);
  vec3 g111 = vec3(gx1.w,gy1.w,gz1.w);

  vec4 norm0 = taylorInvSqrt(vec4(dot(g000, g000), dot(g010, g010), dot(g100, g100), dot(g110, g110)));
  g000 *= norm0.x;
  g010 *= norm0.y;
  g100 *= norm0.z;
  g110 *= norm0.w;
  vec4 norm1 = taylorInvSqrt(vec4(dot(g001, g001), dot(g011, g011), dot(g101, g101), dot(g111, g111)));
  g001 *= norm1.x;
  g011 *= norm1.y;
  g101 *= norm1.z;
  g111 *= norm1.w;

  float n000 = dot(g000, Pf0);
  float n100 = dot(g100, vec3(Pf1.x, Pf0.yz));
  float n010 = dot(g010, vec3(Pf0.x, Pf1.y, Pf0.z));
  float n110 = dot(g110, vec3(Pf1.xy, Pf0.z));
  float n001 = dot(g001, vec3(Pf0.xy, Pf1.z));
  float n101 = dot(g101, vec3(Pf1.x, Pf0.y, Pf1.z));
  float n011 = dot(g011, vec3(Pf0.x, Pf1.yz));
  float n111 = dot(g111, Pf1);

  vec3 fade_xyz = fade(Pf0);
  vec4 n_z = mix(vec4(n000, n100, n010, n110), vec4(n001, n101, n011, n111), fade_xyz.z);
  vec2 n_yz = mix(n_z.xy, n_z.zw, fade_xyz.y);
  float n_xyz = mix(n_yz.x, n_yz.y, fade_xyz.x);
  return 2.2 * n_xyz;
}

float rand1(float x) {
    return fract(sin(x) * 43758.5453123);
}
vec2 hash( vec2 x )
{
    const vec2 k = vec2( 0.3183099, 0.3678794 );
    x = x*k + k.yx;
    return -1.0 + 2.0*sin((u_time*speed)*amp*fract(16.0 * k*fract( x.x*x.y*(x.x+x.y))));
}

float noise( in vec2 p )
{
    vec2 i = floor( p );
    vec2 f = fract( p );
    
    vec2 u = f*f*(3.0-2.0*f);

    return mix( mix( dot( hash( i + vec2(0.0,0.0) ), f - vec2(0.0,0.0) ),
                     dot( hash( i + vec2(1.0,0.0) ), f - vec2(1.0,0.0) ), u.x),
                mix( dot( hash( i + vec2(0.0,1.0) ), f - vec2(0.0,1.0) ),
                     dot( hash( i + vec2(1.0,1.0) ), f - vec2(1.0,1.0) ), u.x), u.y);
}
float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
}
mat2 rot(float a){
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
}

float sine(float rate){
    return sin(u_time*rate);
}

// float sdBox( vec3 p, vec3 b )
// {
//     vec3 q = abs(p) - b;
//     return length(max(q,0.0)) + min(max(q.x,max(q.y,q.z)),0.0);
// }


float sdCylinder(vec3 p, vec3 a, vec3 b, float r)
{
    vec3  ba = b - a;
    vec3  pa = p - a;
    float baba = dot(ba,ba);
    float paba = dot(pa,ba*.8);
    float x = length(pa*baba-ba*paba) - r*baba;
    float y = abs(paba-baba*0.5)-baba*0.5;
    float x2 = x*x;
    float y2 = y*y*baba;
    
    float d = (max(x,y)<0.0)?-min(x2,y2):(((x>0.0)?x2:0.0)+((y>0.0)?y2:0.0));
    
    return sign(d)*sqrt(abs(d))/baba;
}

float sdCutHollowSphere( vec3 p, float r, float h, float t )
{
  float w = sqrt(r*r-h*h);
  vec2 q = vec2( length(p.xz)-.4, p.y );
  return ((h*q.x<w*q.y) ? length(q-vec2(w,h)) : 
                          abs(length(q)-r) ) - t;
}

float sdMushroom(vec3 p, float r, float h, float tilt, float bend) {
    
    float capY = .9;
    float capHeight = .4; // smaller = flatter

    // Bend sideways as height increases, anchored at y = -1.
    vec3 bent = p;
    bent.x -= bend * (p.y + .80) * (p.y + .60);

    float stem = sdCylinder(
        bent, vec3(0.0, -1.0, 0.0), vec3(0.0, 1.0, 0.0), 0.3
    );

    vec3 q = bent - vec3(0.0, capY, 0.0);
    q.yz *= rot(tilt);
    q.y = -q.y;
    q.y /= capHeight;

    float cap = sdCutHollowSphere(vec3(q.x, q.y + capHeight, q.z), r, h, 0.18) * capHeight;
    return smin(stem, cap, 0.55);
}

// float sdTorus( vec3 p, vec2 t )
// {
//     vec2 q = vec2(length(p.xz)-t.x,p.y);
//     return length(q)-t.y;
// }

// float sdSphere( vec3 p, float r )
// {
//   return length(p) - r;
// }



float GetDist(vec3 p) {
    float spacing = uspace;
    vec2 cell = floor(p.xz / spacing + 0.5);
   float floorHeight = -.41 * cnoise(vec3(p.xz * 0.73, u_time * 0.01));
    float d = (p.y + 1.0 - floorHeight) * 4.7;

    // Check neighboring cells too, so shapes aren't cut off at cell edges.
    for (int x = -1; x <= 1; x++) {
        for (int z = -1; z <= 1; z++) {
            vec2 id = cell + vec2(float(x), float(z));
            float seed = dot(id, vec2(127.1, 311.7));

            float mushroomSize = mix(0.0005, u_height, rand1(seed));
            float bend = mix(-0.15, 0.15, rand1(seed + 10.0));
            float tilt = mix(-0.3, 0.06, rand1(seed + 29.0));
            float yaw = 6.2831853 * rand1(seed + 27.0);

            vec2 center = id * spacing;
            center += vec2(
                rand1(seed + 61.0) - 0.5,
                rand1(seed + 79.0) - 0.5
            ) * 0.6;

            // Keep the bottom of each differently sized stem at ground level.
            vec3 q = p - vec3(center.x, -1.0 + mushroomSize, center.y);
            q.xz *= rot(yaw);
            q /= mushroomSize;

            float mushroom = sdMushroom(q, 0.8, 0.5, tilt, bend);
            d = min(d, mushroom * mushroomSize);
        }
    }

    return d;
}
bool inShadow(vec3 origin, vec3 lightPos) {
    vec3 toLight = lightPos - origin;
    float lightDist = length(toLight);
    vec3 direction = toLight / max(lightDist, 0.0001);
    float t = 0.0;

    for (int i = 0; i < MAX_STEPS; i++) {
        if (t >= lightDist) return false;

        float distanceToScene = GetDist(origin + direction * t);
        if (distanceToScene < SURF_DIST) return true;
        t += distanceToScene;
    }

    return false;
}

float rayMarch(vec3 rayO, vec3 rayD){
    float distO = .0;
    
    for(int i=0; i<MAX_STEPS; i++){
        vec3 p = rayO+distO*rayD;
        float distSc = GetDist(p);
        distO += distSc;
        if(distSc<SURF_DIST || distO>MAX_DIST) break;
    }
    return distO;
}

vec3 GetNormal(vec3 p) {
    float d = GetDist(p);
    vec2 e = vec2(0.01,0);
    
    vec3 n = d - vec3(
        GetDist(p-e.xyy),
        GetDist(p-e.yxy),
        GetDist(p-e.yyx));
    
    return normalize(n);
}

float getLight(vec3 p) {
    vec3 lightPos = vec3(lightx, lighty, lightz);
    vec3 l = normalize(lightPos-p);
    vec3 n = GetNormal(p);
    
    float dif = clamp(dot(n, l), 0.,.7);
    float d = rayMarch(p+n*SURF_DIST*2., l);
if (dif > 0.0 && inShadow(p + n * SURF_DIST * 2.0, lightPos)) {
    dif *= 0.7;
}
    
    return dif;
}

float getLight2(vec3 p) {
    vec3 lightPos = vec3(1, 1, 0);
    vec3 l = normalize(lightPos-p);
    vec3 n = GetNormal(p);
    
    float dif2 = clamp(dot(n, l),.0, 3.);
    float d = rayMarch(p+n*SURF_DIST*2., l);
    if(d<length(lightPos-p)) dif2 *= .1;
    
    return dif2;
}



void main()
{
    vec2 uv = (gl_FragCoord.xy-.5*u_resolution.xy)/u_resolution.y;

    vec3 blobCol = vec3(red, green, blue);
    vec3 bgCol = vec3(red*0.2, green*0.2, blue*0.2); // pick any background color here

    vec3 rayO = vec3(1.8,u_camY , u_time * speed);
    vec3 rayD = normalize(vec3(uv.x,uv.y,1.));

    float d = rayMarch(rayO,rayD);
    vec3 col;


    if (d < MAX_DIST) {
        vec3 p = rayO + rayD * d;
        float dif = getLight(p);
        dif += u_lightPulse;
        dif = clamp(dif, 0.4, 1.0);
        float centerY = 2.0;
        float spread = 4.1;

        float middle =  smoothstep(0.0, spread, abs(p.y - centerY));
        vec3 blobCol2 = vec3(blue, red, green);

        col = dif * mix(blobCol, blobCol2, middle);
    } else {
        col = bgCol;
    }

    gl_FragColor = vec4(col * u_brightness, 1.0);
}