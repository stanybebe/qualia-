#ifdef GL_ES
precision mediump float;
#endif

varying vec2 vTexCoord;
uniform sampler2D tex;
uniform vec2 texelSize;
uniform float blurAmt;
uniform float u_time;
uniform float u_bulgeAmt;

void main() {
    vec2 uv = vTexCoord;

    // Bulge: lower this value toward 0 for less distortion.
    float bulgeStrength = u_bulgeAmt;
    vec2 fromCenter = uv - vec2(0.5);
    float falloff = 1.0 / (1.0 + dot(fromCenter, fromCenter) * 3.0);
    uv = vec2(0.5) + fromCenter * (1.0 - bulgeStrength * falloff);

    // Separate RGB samples.
    vec3 color;
    color.r = texture2D(tex, uv + vec2(0.0, 0.0025)).r;
    color.g = texture2D(tex, uv + vec2(-0.005, 0.0)).g;
    color.b = texture2D(tex, uv + vec2(0.0, -0.005)).b;

    // Keep the existing adjustable blur.
    if (blurAmt > 0.0) {
        vec2 o = texelSize * blurAmt;
        vec3 blurred = color;
        blurred += texture2D(tex, uv + vec2(-o.x, -o.y)).rgb;
        blurred += texture2D(tex, uv + vec2( o.x, -o.y)).rgb;
        blurred += texture2D(tex, uv + vec2(-o.x,  o.y)).rgb;
        blurred += texture2D(tex, uv + vec2( o.x,  o.y)).rgb;
        color = mix(color, blurred / 5.0, clamp(blurAmt / 5.0, 0.0, 1.0));
    }

    // Cheap animated grain and red/yellow scanlines.
    float grain = fract(sin(dot(gl_FragCoord.xy + floor(u_time),
                                vec2(12.9898, 78.233))) * 43758.5453);
    float stripe = step(0.5, mod(gl_FragCoord.y, 2.5));
    color += vec3(1.0, stripe, 0.0) * (0.0001 / max(grain, 0.02));
    float line = 1.0 - step(1.0, mod(gl_FragCoord.y, 1.5));
    color *= 1.0 - 0.27 * line;
    gl_FragColor = vec4(color, 1.0);
}